import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { JSDOM, VirtualConsole } from 'jsdom';
import { seoDocument } from '../server/seo.js';
import { seoProductForPath } from '../seo-products.js';
import { products } from '../data.js';

const {outputFiles} = await build({ entryPoints:['app.js'], format:'esm', bundle:true,
  write:false, logLevel:'silent', minify:true });
const bundle = outputFiles[0].text;
const productPath = '/producto/churu-losos-i-kuritsa';
const family = products.find(p=>p.id === seoProductForPath(productPath).id);
const variants = family.variants.map(v=>({
  product_id:family.id, variant_id:v.id, name:family.name, label:v.label,
  brand:family.brand, category:family.category, pet:family.pet, image_path:family.image.src,
  description:family.description, priceCents:150, price_confirmed:true, orderable:true,
  source_orderable:true, availableForCart:true, sale_status:'available', deliveryAvailable:true
}));

async function visit(path, response, check, {beforeLoad, duringLoad, db, suffix=''} = {}) {
  const page = await seoDocument(path, db);
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.message));
  const dom = new JSDOM(page,{virtualConsole,url:'https://catmandog.es'+path+suffix,runScripts:'outside-only',pretendToBeVisual:true});
  const w = dom.window, d = w.document;
  let release;
  w.performance.getEntriesByType = () => [];
  w.CSS = {escape: String};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  const Observer = class {observe(){} unobserve(){} disconnect(){}};
  Object.assign(w,{structuredClone, scrollTo(){},matchMedia:()=>({matches:false,addEventListener(){}}),
    IntersectionObserver:Observer,ResizeObserver:Observer,
    fetch:async url=>url==='/api/catalog' ? new Promise(resolve=>{
      release=()=>resolve({ok:!!response,json:async()=>response});
    }) : {ok:false,status:404,json:async()=>({})}});
  const heading = d.querySelector('main h1'), title = d.title;
  const before = d.querySelector('main').innerHTML;
  try {
    beforeLoad?.(w);
    await w.eval(`(async () => {${bundle}})()`);
    assert.equal(d.querySelector('main h1'),heading,'keep first paint during a slow response');
    duringLoad?.(d);
    release();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(d.title,title);
    await check(d,heading,before);
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(errors,[]);
  } finally {w.close()}
}
test('product first paint survives failures, missing family and successful activation',async()=>{
  for (const response of [null,{variants:[]},{variants:[{product_id:'other',variant_id:'other'}]}]) {
    await visit('/ru'+productPath,response,(d,h,html)=>{
      assert.equal(d.querySelector('main').innerHTML,html);
      assert.equal(d.querySelector('main h1'),h);
    });
  }
  for(const lang of ['', '/ru','/uk']) await visit(lang+productPath,{variants},(d,h)=>{
    assert.equal(d.querySelector('.detail-copy h1'),h);
    assert.ok(d.querySelector('[data-product-reviews]'));
    const summary = d.querySelector('[data-review-summary="store"]');
    assert.ok(summary);
    assert.ok(d.querySelector('.buy-row').compareDocumentPosition(summary) & 4);
    assert.ok(d.querySelector('.detail-price').compareDocumentPosition(summary) & 4);
    assert.equal(d.querySelectorAll('main h1').length,1);
    const option = d.querySelector('main a[data-variant]:not(.active)');
    const name = h.textContent;
    option.click();
    assert.equal(d.querySelector('main h1').textContent,name);
    assert.equal(new URL(d.URL).searchParams.get('variant'),option.dataset.variant);
    d.querySelector('main [data-buy]').click();
    const cart = JSON.parse(d.defaultView.localStorage.getItem('catmandog-cart'));
    assert.equal(cart[0].variantId,option.dataset.variant);
  });
});
test('failed catalog does not erase product links on listing pages',async()=>{
  for (const path of ['/ru/catalogo/gatos/arena','/uk/selecciones/gatos']) {
    await visit(path,null,(d,h)=>{
      assert.equal(d.querySelector('main h1'),h);
      assert.ok(d.querySelector('main a[href*="/producto/"]'));
    });
  }
});
test('journal checklist and article nodes survive catalog completion',async()=>{
  await visit('/revista/esterilizacion-gatos',{variants},(d,h)=>{
    assert.equal(d.querySelector('main h1'),h);
    assert.ok(d.querySelector('[data-journal-list]'));
  });
});

test('home keeps the search in progress and the existing cart when recurring controls activate', async()=>{
  const item = {productId:family.id, variantId:variants[0].variant_id, qty:2};
  let input;
  await visit('/ru/',{variants},(d,h)=>{
    assert.equal(d.querySelector('main h1'),h);
    assert.equal(d.querySelector('#hero-search'),input);
    assert.equal(d.activeElement,input);
    assert.equal(input.value,'Churu');
    assert.equal(d.querySelectorAll('#hero-search-suggestions').length,1);
    assert.equal(d.querySelector('.hero-catalog-cta').hash,'#home-catalog');
    assert.equal(d.querySelectorAll('#home-recurring').length,1);
    const pet = '[data-quick-basket-pet="cat"]';
    for (const active of [true,false]) {
      d.querySelector(pet).click();
      assert.equal(d.querySelector(pet).getAttribute('aria-pressed'),String(active));
      assert.match(d.querySelector('[data-quick-basket-summary]').textContent,/3,00/);
    }
  },{
    beforeLoad: w=>w.localStorage.setItem('catmandog-cart',JSON.stringify([item])),
    duringLoad: d=>{
      input=d.querySelector('#hero-search');
      input.focus();
      input.value='Churu';
    }
  });
});

test('direct catalog and category entries retain headings and activate filters',async()=>{
  const db = {query:async sql=>({rows:sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ?
    variants.map(v=>({...v,source_price_cents:v.priceCents,availability:'source_on_demand'})) : []})};
  for (const path of ['/catalogo','/catalogo/gatos/premios','/ru/catalogo/gatos/premios','/uk/catalogo/gatos/premios']) {
    await visit(path,{variants},async(d,h)=>{
      assert.equal(d.querySelector('main h1'),h);
      assert.equal(d.querySelectorAll('#catalog-search').length,1);
      assert.ok(d.querySelector('#catalog-grid .product-card-open'));
      assert.ok(d.querySelector('.filters button'));
      if (path === '/catalogo') return;
      const w = d.defaultView;
      const read = () => [d.title, d.querySelector('main h1').textContent, d.querySelector('main .lead')?.textContent];
      const initial = read();
      for (const value of ['low','high','name','popular']) {
        const select = d.querySelector('#sort');
        const changed = new Promise(resolve => w.addEventListener('hashchange', resolve, {once:true}));
        select.value = value;
        select.dispatchEvent(new w.Event('change',{bubbles:true}));
        await changed;
        assert.deepEqual(read(), initial);
        assert.equal(d.querySelector('#sort').value,value);
      }
      w.location.hash = '#/catalog?pet=dog&group=treats';
      await new Promise(resolve => w.addEventListener('hashchange', resolve, {once:true}));
      assert.notEqual(read()[1], initial[1]);
    },{db,duringLoad:d=>assert.ok(d.querySelector('#catalog-grid .product-card a'),path)});
  }
});

function changeHash(w, hash) {
  const changed = new Promise(resolve => w.addEventListener('hashchange', resolve, {once:true}));
  w.location.hash = hash;
  return changed;
}

test('document anchors preserve the product, selected SKU and canonical on entry and history traversal', async()=>{
  const sku = variants[1].variant_id;
  for (const prefix of ['', '/ru', '/uk']) {
    const path = prefix + productPath;
    await visit(path,{variants},async(d,h)=>{
      const w = d.defaultView;
      const canonical = d.querySelector('link[rel="canonical"]').href;
      const image = d.querySelector('.detail-image img');
      const check = () => {
        assert.equal(w.location.pathname,path);
        assert.equal(d.querySelector('main h1'),h);
        assert.equal(d.querySelector('.detail-image img'),image);
        assert.equal(d.querySelector('[data-product-reviews]').dataset.productReviews,sku);
        assert.equal(d.querySelector('link[rel="canonical"]').href,canonical);
      };
      check();
      await changeHash(w,'#reviews');
      check();
      const back = new Promise(resolve => w.addEventListener('hashchange',resolve,{once:true}));
      w.history.back();
      await back;
      assert.equal(w.location.hash,'#details');
      check();
      await changeHash(w,'');
      check();
    },{suffix:'?variant='+sku+'#details'});
  }
});

test('anchors keep server content when the catalog fails or omits the required SKU', async()=>{
  for (const path of ['/ru'+productPath,'/catalogo/gatos/arena','/uk/selecciones/gatos']) {
    await visit(path,null,(d,h,html)=>assert.equal(d.querySelector('main').innerHTML,html),
      {suffix:'#details'});
  }
  await visit(productPath,{variants:variants.slice(1)},(d,h,html)=>assert.equal(d.querySelector('main').innerHTML,html),{
    suffix:'#details',
    beforeLoad:w=>{
      const guard = w.document.createElement('meta');
      guard.name='catalog-snapshot';
      guard.content='1';
      guard.dataset.sku=variants[0].variant_id;
      w.document.head.append(guard);
    }
  });
});

test('a legacy cart route still opens and returning to an anchor restores the page', async()=>{
  await visit('/ru/',{variants},async(d,h)=>{
    const w=d.defaultView;
    await changeHash(w,'#/cart');
    assert.equal(d.querySelector('.hero-title'),null);
    assert.ok(d.querySelector('main h1'));
    await changeHash(w,'#home-catalog');
    assert.ok(d.querySelector('#home-catalog'));
  },{suffix:'#home-catalog'});
});

test('journal anchors retain the heading and active checklist without the catalog', async()=>{
  await visit('/revista/esterilizacion-gatos',null,async(d,h)=>{
    const box = d.querySelector('#journal-prep input[type=checkbox]');
    box.click();
    await changeHash(d.defaultView,'#reviews');
    assert.equal(d.querySelector('main h1'),h);
    assert.equal(d.querySelector('#journal-prep input[type=checkbox]'),box);
    assert.ok(box.checked);
  },{suffix:'#journal-prep'});
});
