import test from 'node:test';
import assert from 'node:assert/strict';
import { skuPassport } from '../server/sku-passport.js';
import { royalCaninEnergy4300 as product } from '../royal-canin-energy-4300.js';

const source = product.variants[0];
const row = { variant_id: source.id, product_id: product.id, name: product.name, category: product.category,
  price_accepted:true, sale_price_cents:9499, purchase_quote:source.purchaseQuote };
const live = { ...row, orderable:true, delivery_available:true, pickup_available:false,
  merchant_approved:true, merchant_availability:'in_stock' };

test('direct B2B route is known, a net quote is not a recorded batch', () => {
  const p = skuPassport(row,live,source);
  assert.deepEqual(p.suppliers,['Royal Canin']);
  assert.equal(p.baseCents,7183);
  assert.equal(p.unitCost,null);
  assert.equal(p.estimate,null);
  assert.deepEqual(Object.keys(p.issues),['tax']);
  assert.equal(p.publication.feed,true);
  assert.equal(p.publication.index,true);
  assert.equal(p.publication.pickup,false);
  assert.equal(p.publication.gtin,'3182550837958');
});
test('no pickup or Merchant approval required for organic listing', () => {
  const p = skuPassport(row,{...live,merchant_approved:false,merchant_availability:null},source);
  assert.equal(p.publication.index,true);
  assert.equal(p.publication.feed,false);
  assert.equal(p.issues.feed,undefined);
});
test('separate document, quote per case and unit cost, never add taxes to verified costs', () => {
  const p = skuPassport({...row,stock_quantity:3,cost_quantity:12,total_cost_cents:1401,
    purchase_quote:{priceCents:1200,unitsPerPurchase:12,taxBasis:'excludes_iva',taxRateBps:1000,recargoRatePercent:1.4}},null,{});
  assert.equal(p.unitCost,117);
  assert.equal(p.estimate,111);
  assert.ok(p.issues.document);
  assert.ok(p.issues.page);
  assert.equal(p.issues.tax,undefined);
});

test('a one-off exhausted batch does not redefine the brand route or flag current margin', () => {
  const item = {variant_id:'example', brand:'Churu',price_accepted:true,sale_price_cents:209,
    cost_quantity:1,total_cost_cents:219,stock_quantity:0};
  const source = {productSource:{kind:'retailer',name:'Kiwoko',url:'https://example.com'}};
  const p = skuPassport(item,null,source);
  assert.equal(p.route,'Albet · по бренду');
  assert.equal(p.unitCost,219);
  assert.equal(p.issues.margin,undefined);
  assert.ok(skuPassport({...item,stock_quantity:1},null,source).issues.margin);
  const retail = skuPassport({...item,brand:'Other'},null,source);
  assert.match(retail.route,/розничный ориентир/);
  assert.ok(retail.issues.supplier);
});

test('Ownat uses the exact tariff unit and keeps case precision without assigning stock cost', () => {
  const item = {brand:'Ownat',ean:'123',article:'057019',shop_price_tax_basis:'excludes_iva',
    raw_prices:{kind:'recommended_shop_ex_iva',unitsPerCase:12,recommendedShopCaseCents:2258}};
  const row = {variant_id:'example',tariffs:[item]};
  const p = skuPassport(row,null,{ean:'123'});
  assert.equal(p.reference.cents,188);
  assert.equal(p.reference.caseCents,2258);
  assert.equal(p.article,'057019');
  assert.equal(p.unitCost,null);
  assert.equal(p.issues.cost,undefined);
  assert.ok(skuPassport(row,null,{ean:'456'}).issues.cost);
  assert.equal(skuPassport({...row,tariffs:[{...item,raw_prices:{},shop_price_cents:818}]},null,{ean:'123'}).reference.cents,818);
});

test('Atelier uses standard price independently of sale promotions, with explicit offer precedence', () => {
  const item = {variant_id:'cats-atelier-rd-st',sale_price_cents:2000};
  const source = {supplier:{name:'Cat’s Atelier'},retailPrice:38,pricingBasis:{kind:'exact_retail'}};
  assert.equal(skuPassport(item,null,source).reference.cents,2470);
  const p = skuPassport({...item,supplier_cost_cents:1800,supplier_note:'agreement'},null,source);
  assert.equal(p.reference.cents,1800);
  assert.match(p.reference.label,/agreement/);
  assert.ok(skuPassport(item,null,{...source,retailPrice:null}).issues.cost);
});

test('only an exact Yagu article or explicitly accepted retail procurement yields a price', () => {
  const row = {variant_id:'yagu-40BW230-studio'};
  const source = {supplier:{name:'Grupo Yagu',sku:'40BW230'}};
  assert.equal(skuPassport(row,null,source).reference.cents,1946);
  assert.ok(skuPassport({variant_id:'other'},null,source).issues.cost);
  assert.ok(skuPassport(row,null,{productSource:{kind:'retailer',name:'Kiwoko'},retailPrice:15}).issues.cost);
});
