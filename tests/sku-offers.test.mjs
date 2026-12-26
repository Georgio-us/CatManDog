import test from 'node:test';
import assert from 'node:assert/strict';
import { offerPrice, offerRow, couponNote } from '../sku-offers.js';
import { priceQuote } from '../server/pricing.js';
import { storefrontCatalogRows } from '../server/catalog.js';
import { checkoutTotals } from '../checkout-model.js';
import { basketModel } from '../pickup-flow.js';
import { financePreview } from '../server/finance.js';
import { createStripeCheckout } from '../server/stripe.js';
import { seoDocument } from '../server/seo.js';
import { applyServerCatalog } from '../server-prices.js';

const rows = [5000, 2000].map((price, i) => ({
  product_id: 'p', variant_id: 'sku'+i, name: 'Test', label: i+' kg', sale_status: 'available',
  price_confirmed: true, source_price_cents: price, sale_price_cents: price, price_accepted: true,
  offer_percent: i ? 0 : 10, pickup_available: true, stock_quantity: 4, availability: 'on_hand',
  sourcing_availability: 'on_hand', orderable: true, delivery_available: true
}));
const lines = rows.map(r => ({productId:'p', variantId:r.variant_id, qty:1}));
const promo = { code:'TEST', percent_off:10, percent:10, free_delivery:true, freeShipping:true };

test('offers are per SKU, rounded per unit and reversible without mutating regular prices', () => {
  assert.equal(offerPrice(9539,10),8585);
  assert.equal(offerPrice(105,10),95);
  assert.equal(offerPrice(1,99),1);
  assert.equal(offerPrice(5000,0),5000);
  assert.equal(offerRow(offerRow(rows[0])).sale_price_cents,4500);
  const items = storefrontCatalogRows(rows);
  assert.deepEqual(items.map(i => i.priceCents), [4500,2000]);
  assert.equal(rows[0].sale_price_cents,5000);
  const products = [], catalog = [];
  applyServerCatalog(products,catalog,items);
  assert.equal(products[0].variants.filter(v=>v.offerPercent).length,1);
  assert.equal(basketModel(lines,products,promo).totalCents,6300);
  applyServerCatalog(products,catalog,storefrontCatalogRows(rows.map(r=>({...r,offer_percent:0}))));
  assert.equal(products[0].variants.some(v=>v.offerPercent),false);
  assert.equal(basketModel(lines,products,null).totalCents,7000);
});

test('mixed cart uses a coupon only on ordinary units in quote, checkout, Stripe and invoice', async () => {
  const quote = priceQuote(lines,rows,promo,0);
  assert.deepEqual([quote.subtotalCents,quote.discountCents,quote.totalCents],[6500,200,6300]);
  assert.deepEqual(quote.items.map(i=>i.couponCents),[0,200]);
  const locked = rows.map(({sale_price_cents,price_accepted,...rest})=>rest);
  assert.deepEqual(priceQuote(lines,locked,promo,0),quote);
  const cart = quote.items.map(i=>({...i,price:i.unitPriceCents/100}));
  assert.equal(checkoutTotals(cart,promo,0).total,63);
  assert.match(couponNote(cart,promo,'ru'),/только на товары без акции/);
  const order = { id:'test', items:quote.items, subtotal_cents:6500, total_cents:6300, discount_cents:200, delivery_cents:0 };
  const invoice = financePreview(order,quote.items.map(i=>({quantity:i.qty,unit_price_cents:i.unitPriceCents,
    coupon_cents:i.couponCents,tax_rate_bps:1000})).reverse());
  assert.deepEqual(invoice.lines.map(i=>i.grossCents),[1800,4500]);
  const old = {...process.env};
  try {
    Object.assign(process.env,{PUBLIC_BASE_URL:'https://catmandog.es',STRIPE_SECRET_KEY:'sk_test_mock',STRIPE_WEBHOOK_SECRET:'whsec_mock'});
    await createStripeCheckout(order,'es',async (_, {body})=>{
      assert.deepEqual([0,1].map(i=>body.get(`line_items[${i}][price_data][unit_amount]`)),['4500','1800']);
      return {ok:true,json:async()=>({id:'cs_test_mock',url:'https://checkout.stripe.com/mock',amount_total:6300,currency:'eur'})};
    });
  } finally { process.env=old; }
});

test('only discounted items do not consume a coupon or unlock coupon delivery', () => {
  const quote=priceQuote([{...lines[0],qty:2}],rows,promo,399);
  assert.equal(quote.promoCode,null);
  assert.equal(quote.discountCents,0);
  assert.equal(quote.totalCents,9399);
  const tiny=[{...rows[0],sale_price_cents:1000}];
  assert.equal(priceQuote([lines[0]],tiny,promo).deliveryCents, priceQuote([lines[0]],tiny).deliveryCents);
  assert.equal(priceQuote([{...lines[1],offerPercent:99,qty:2}],rows,promo,0).totalCents,3600);
});

test('offers landing has localized routes and no static campaign dates', async () => {
  for(const [path,title] of [['/ofertas','Ofertas'],['/ru/ofertas','Акции'],['/uk/ofertas','Акції']]){
    const html = await seoDocument(path);
    assert.ok(html.includes(`<h1 class="page-title">${title}</h1>`));
    assert.ok(html.includes(`href="${path}"`));
  }
});

test('offers filter isolates formats before search, price filtering and sorting', async () => {
  const {filterCatalog} = await import('../catalog-listing.js');
  const products = [{ id:'food', name:'Puppy', brand:'ACANA', pet:'dog', category:'Корм',
    defaultVariantId:'mini', variants:[
      {id:'mini', label:'1 kg', price:4, saleStatus:'available'},
      {id:'large', label:'6 kg', price:36, offerPercent:10, regularPriceCents:4000, saleStatus:'available'},
      {id:'mid', label:'2 kg', price:19, offerPercent:5, regularPriceCents:2000, saleStatus:'available'},
      {id:'old', price:10, offerPercent:5, regularPriceCents:1050, storefrontRetired:true}
    ]}];
  const filter = query => filterCatalog(products, new URLSearchParams('offers=1&'+query),
    {translate:x=>x,language:'en',matchedVariants:new Map()}).map(p=>p.defaultVariantId);
  assert.deepEqual(filter('sort=low&category=Корм&brand=ACANA&pet=dog'), ['mid','large']);
  assert.deepEqual(filter('maxPrice=22'), ['mid']);
  assert.deepEqual(filter('q=Puppy+6+kg'), ['large']);
  assert.deepEqual(filter('q=Puppy+1+kg'), []);
  assert.deepEqual(filter('pet=cat'), []);
  assert.equal(products[0].variants.length,4);
});

test('localized offers, sitemap, orderable preorder markup and removal stay in sync', async () => {
  const { serveSeo } = await import('../server/seo.js');
  const row = {...rows[0], product_id:'acana-wet-salmon',variant_id:'acana-wet-salmon-85g',
    name:'ACANA Salmon', label:'85 г', image_path:'/assets/food/editorial/acana-wet-salmon-v1.webp',
    brand:'Acana'};
  const db = {query:async sql=>({rows:sql.includes('SELECT v.id AS variant_id,v.product_id,p.name')?[row]:[]})};
  const sitemap = {writeHead(){}, end(body){this.body=body}};
  await serveSeo({method:'GET'},sitemap,'/sitemap.xml',db);
  for (const prefix of ['', '/ru','/uk']) {
    const path=prefix+'/ofertas';
    assert.ok(sitemap.body.includes(path+'</loc>'));
    const html=await seoDocument(path,db);
    assert.ok(html.includes('"@type":"ItemList"'));
    assert.ok(!html.includes('noindex'));
    const detail=prefix+'/producto/acana-premium-pate-salmon-chicken';
    assert.ok(html.includes(detail+'?variant='+row.variant_id));
    const product=await seoDocument(detail,db,row.variant_id);
    assert.ok(product.includes('https://schema.org/InStock'));
    assert.match(product, /class="detail-price">45,00\s*€ <del class="offer-regular">50,00\s*€<\/del> <span class="offer-badge">-10%/);
    assert.ok(product.includes('rel="canonical" href="https://catmandog.es'+detail+'"'));
  }
  Object.assign(row,{sale_status:'preorder', availability:'source_on_demand',stock_quantity:0});
  // Ending a discount must not hide a purchasable preorder from its product page.
  const regular = await seoDocument('/producto/acana-premium-pate-salmon-chicken',db,row.variant_id);
  assert.match(regular, /"availability":"https:\/\/schema.org\/PreOrder"/);
  assert.match(regular, /class="detail-price">50,00\s*€<\/div>/);
  await serveSeo({method:'GET'},sitemap,'/sitemap.xml',db);
  assert.ok(!sitemap.body.includes('/ofertas</loc>'));
  assert.ok((await seoDocument('/ofertas',db)).includes('noindex,follow'));
});

test('food shelves prefer the discounted format only if it belongs on that shelf', async () => {
  const {catFoodAssortment} = await import('../cat-food-storefront.js');
  const {commercialFoodAssortment} = await import('../commercial-food-storefronts.js');
  const family = { product_id:'food', variant_id:'regular', pet:'both', category:'Корм', food_type:'dry', deliveryAvailable:true };
  const rows = [family,{...family,variant_id:'pickup',deliveryAvailable:false,offerPercent:15},
    {...family,variant_id:'sale',offerPercent:5}];
  for (const list of [catFoodAssortment(rows,false),commercialFoodAssortment(rows,true)]) {
    assert.deepEqual(list.dry.map(row=>row.variant_id),['sale']);
  }
  assert.equal(catFoodAssortment(rows.slice(0,2),false).dry[0].variant_id,'regular');
});

test('offers HTML uses browser shelf priority across sizes and shows the euro symbol', async () => {
  const items = [
    {...rows[0], product_id:'acana-wet-salmon', variant_id:'acana-wet-salmon-85g'},
    {...rows[0], product_id:'acana-first-feast', variant_id:'acana-first-feast-1800g'},
    {...rows[1], product_id:'acana-first-feast', variant_id:'acana-first-feast-340g', display_priority:999}
  ];
  const db = {query:async sql=>({rows:sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ? items : []})};
  for (const prefix of ['', '/ru', '/uk']) {
    const html = await seoDocument(prefix + '/ofertas', db);
    const cards = [...html.matchAll(/data-listing-sku="([^"]+)"/g)].map(match=>match[1]);
    assert.deepEqual(cards, [items[1].variant_id, items[0].variant_id]);
    assert.equal((html.match(/class="product-availability-tag product-availability-available"/g) || []).length, 2);
    assert.match(html, /class="product-price">45,00\s*€/);
  }
});

test('switching a five percent offer to seven reprices the original unit on site and at checkout', () => {
  for (const [regular,expected] of [[2189,2036],[139,129],[140,130],[7379,6862]]) {
    const sku = {...rows[0],source_price_cents:regular,sale_price_cents:regular,offer_percent:5};
    const [before] = storefrontCatalogRows([sku]);
    sku.offer_percent = 7;
    const [after] = storefrontCatalogRows([sku]);
    assert.equal(before.regularPriceCents,regular);
    assert.equal(after.regularPriceCents,regular);
    assert.equal(after.offerPercent,7);
    assert.equal(after.priceCents,expected);
    assert.equal(offerRow(sku).sale_price_cents,expected);
    assert.equal(priceQuote([lines[0]],[sku],null,0).totalCents,expected);
  }
});

test('free shipping coupon applies only with a regular line below the local threshold', () => {
  const sale = { price: 10, qty: 1, offerPercent: 7 };
  const regular = { price: 12, qty: 1 };
  for (const [items, fee] of [[[sale], 4.99], [[regular], 0], [[regular, sale], 0]]) {
    assert.equal(checkoutTotals(items, promo).delivery, fee);
    assert.equal(checkoutTotals(items, { ...promo, freeShipping:false }).delivery, 4.99);
  }
  assert.equal(checkoutTotals([{ ...sale, qty:10 }], null).delivery, 0);
});

test('campaign respects reservations, open commitments and the end date at checkout and on storefront', () => {
  const last = {...rows[0],stock_quantity:3,reserved_quantity:1,committed_quantity:1,
    offer_start:'2020-01-01T00:00Z',offer_end:'2099-01-01T00:00Z'};
  const [sku] = storefrontCatalogRows([last]);
  assert.equal(sku.offerLimit,1);
  assert.equal(sku.priceCents,4500);
  assert.equal(priceQuote([lines[0]],[last],null,0).totalCents,4500);
  assert.throws(()=>priceQuote([{...lines[0],qty:2}],[last],null,0),/Доступно по акции: 1/);
  for (const change of [{stock_quantity:0},{reserved_quantity:2},{committed_quantity:2},
    {offer_end:'2021-01-01T00:00Z'},{offer_start:'2098-01-01T00:00Z'}]) {
    const row={...last,...change};
    assert.equal(storefrontCatalogRows([row])[0].priceCents,5000);
    assert.equal(priceQuote([lines[0]],[row],null,0).totalCents,5000);
  }
});
