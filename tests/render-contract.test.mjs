import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { JSDOM, VirtualConsole } from 'jsdom';
import { seoDocument } from '../server/seo.js';
import { seoProductForPath } from '../seo-products.js';
import { products } from '../data.js';

const {outputFiles} = await build({ entryPoints:['app.js'], format:'iife', bundle:true,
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

async function visit(path, response, check) {
  const page = await seoDocument(path);
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.message));
  const dom = new JSDOM(page,{virtualConsole,url:'https://catmandog.es'+path,runScripts:'outside-only',pretendToBeVisual:true});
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
    w.eval(bundle);
    assert.equal(d.querySelector('main h1'),heading,'keep first paint during a slow response');
    release();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(d.title,title);
    check(d,heading,before);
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
