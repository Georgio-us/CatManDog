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
  assert.equal(p.reference.cents,210);
  assert.equal(p.estimate,210);
  assert.equal(p.baseCents,2258/12);
  assert.equal(p.reference.caseCents,2258);
  assert.equal(p.article,'057019');
  assert.equal(p.unitCost,null);
  assert.equal(p.issues.cost,undefined);
  assert.ok(skuPassport(row,null,{ean:'456'}).issues.cost);
  assert.equal(skuPassport({...row,tariffs:[{...item,raw_prices:{},shop_price_cents:818}]},null,{ean:'123'}).reference.cents,911);
  assert.equal(skuPassport({...row,tariffs:[{...item,raw_prices:{},shop_price_tax_basis:"includes_iva",shop_price_cents:818}]},null,{ean:"123"}).reference.cents,818);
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
  assert.equal(skuPassport(row,null,source).estimate,2168);
  const toy = skuPassport({variant_id:'yagu-7514634-catalog-pack',price_accepted:true,sale_price_cents:379},null,{supplier:{name:'Yagu',sku:'7514634'}});
  assert.equal(toy.estimate,380);
  assert.ok(toy.issues.margin);
  assert.ok(skuPassport({variant_id:'other'},null,source).issues.cost);
  assert.ok(skuPassport(row,null,{productSource:{kind:'retailer',name:'Kiwoko'},retailPrice:15}).issues.cost);
});

test('Albet snack case is divided exactly once and only matches the recorded pack', () => {
  for (const [variant_id,ean,article,cents,total] of [
    ['tc-0ed7b07305-reference-pack','18859387700824','940203',169,188],
    ['tc-61ec2b29f1-reference-pack','4262365738271','940577',83,92],
    ['tc-db3fbe95f1-reference-pack','4262365738424','940550',83,92]
  ]) {
    const p = skuPassport({variant_id},null,{ean});
    assert.equal(p.baseCents,cents);
    assert.equal(p.reference.cents,total);
    assert.equal(p.estimate,total);
    assert.equal(p.reference.caseCents,cents*12);
    assert.equal(p.article,article);
    assert.equal(p.unitCost,null);
    assert.equal(skuPassport({variant_id},null,{ean:'different'}).reference,null);
  }
});

test('gift estimates reflect the default toys and do not assign an actual batch cost', async () => {
  const {normalizeGiftBoxState} = await import('../gift-box-ui.js');
  const basic = normalizeGiftBoxState('mixed');
  assert.deepEqual([basic.wetOne,basic.wetTwo,basic.toy],['royal','leonardo-wet-pure-chicken','mice']);
  assert.equal(normalizeGiftBoxState('churu_only').toy,'mice');
  for (const [variant_id,cents] of [['cmd-gift-box-mix',817],['cmd-gift-box-churu-12',882],['cmd-gift-box-dog-classic',1063],['cmd-gift-box-dog-play',1070]]) {
    const p = skuPassport({variant_id,product_id:variant_id},null,{});
    assert.equal(p.reference.cents,cents);
    assert.equal(p.unitCost,null);
    assert.equal(p.issues.cost,undefined);
    assert.equal(skuPassport({variant_id,supplier_cost_cents:800},null,{}).reference.cents,800);
  }
});

test('missing exact formats explain the gap instead of copying the sale price', () => {
  for (const [variant_id,reason] of [['rc-british-400g',/Royal Canin/],['rc-british-4000g',/Royal Canin/],
    ['rc-maine-coon-400g',/Royal Canin/],['rc-sterilised-senior-10000g',/Royal Canin/],
    ['orijen-regional-red-340g',/Distrivet/],['tc-4b391892b7-reference-pack',/Albet/]]) {
    const p = skuPassport({variant_id,sale_price_cents:900},null,{retailPrice:9});
    assert.equal(p.reference,null);
    assert.match(p.issues.cost,reason);
    assert.equal(skuPassport({variant_id,purchase_price_cents:500},null,{}).issues.cost,undefined);
  }
});

test('Yagu uses the regular unit tariff plus IVA and recargo, even before the first receipt', () => {
  for (const [variant_id, sku, net, gross, retail] of [
    ['dog-nutriplus-adult-chicken-4000026','4000026',3905,4350,4990],
    ['tc-84ace3f3f7-yagu-T68670','T68670',576,642,439],
    ['dog-yagu-harness-blue-1128110','1128110',1090,1376,1345],
    ['yagu-7514968-studio','7514968',1134,1431,1830],
    ['yagu-7845778-catalog-pack','7845778',2778,3506,5602]
  ]) {
    const row = { variant_id, price_accepted:true, sale_price_cents:retail, stock_quantity:0 };
    const source = { supplier:{name:'Grupo Yagu',sku} };
    const p = skuPassport(row,null,source);
    assert.equal(p.baseCents,net);
    assert.equal(p.estimate,gross);
    assert.equal(p.reference.cents,gross);
    assert.equal(p.unitCost,null);
    assert.equal(Boolean(p.issues.margin),retail <= gross);
    assert.equal(skuPassport(row,null,{supplier:{name:'Yagu',sku:'7845785'}}).reference,null);
    assert.equal(skuPassport(row,null,{supplier:{name:'Other',sku}}).reference,null);
    const batch = skuPassport({...row,total_cost_cents:2300,cost_quantity:2},null,source);
    assert.equal(batch.unitCost,1150);
    assert.equal(batch.estimate,gross);
    const manual = skuPassport({...row,supplier_cost_cents:360,supplier_vat_included:true},null,source);
    assert.equal(manual.reference.cents,360);
    assert.equal(manual.estimate,null);
  }
});

test('B2B purchase estimates match shop packs, keep case precision and leave sales alone', async () => {
  const { directSupplierSources } = await import('../server/direct-supplier-sources.js');
  const offers = Object.entries(directSupplierSources).filter(([, v]) => v.caseCents);
  assert.equal(offers.length, 17);
  for (const [variant_id, offer] of offers) {
    const row = { variant_id };
    const source = { ean:offer.ean };
    const p = skuPassport(row, null, source);
    assert.equal(p.route, offer.supplier);
    assert.equal(p.unitCost, null);
    assert.equal(p.estimate, Math.round(offer.caseCents * (offer.iva === 21 ? 1.262 : 1.114) / offer.units));
    assert.equal(skuPassport(row, null, {ean:'other'}).reference, null);
    assert.equal(skuPassport({...row, purchase_price_cents:900}, null, source).reference.cents,900);
  }
  const review = skuPassport({price_basis:'owner', price_review:'Проверить розницу'}, null, {});
  assert.equal(review.issues.retailReview,'Проверить розницу');
});

test('December dry food keeps owner prices separate from market and purchase references', async () => {
  const { catalogRows } = await import('../server/catalog.js');
  const rows = catalogRows().filter(r => ['advance-gastro-sensitive-1500g', 'rc-maxi-puppy'].includes(r.product.id));
  assert.equal(rows.length, 5);
  const expected = new Map([[899,647], [3399,2489], [6999,5227], [10499,7840], [2499,1603]]);
  for (const {product, variant: v} of rows) {
    const current = {variant_id:v.id, product_id:product.id, name:product.name, category:product.category,
      sale_price_cents:v.sourcePriceCents, price_accepted:true};
    const p = skuPassport(current, {...current, orderable:true, delivery_available:true}, v.source);
    assert.ok(v.sourceOrderable);
    assert.equal(p.retailDecision.priceCents, v.sourcePriceCents);
    assert.equal(p.reference.cents, expected.get(v.sourcePriceCents));
    assert.ok(p.retailDecision.offers.every(o => o.cents < v.sourcePriceCents && o.url.startsWith('https://')));
    assert.equal(p.unitCost, null);
    assert.equal(p.publication.path, '/producto/' + (product.pet === 'dog' ? 'royal-canin-maxi-puppy' : 'advance-veterinary-diets-gastroenteric-sensitive-1-5kg'));
    assert.deepEqual(p.issues, {});
  }
});
