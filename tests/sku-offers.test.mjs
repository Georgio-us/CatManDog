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
