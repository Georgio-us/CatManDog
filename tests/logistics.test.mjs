import test from 'node:test';
import assert from 'node:assert/strict';
import { nationalShippingQuote } from '../server/national-shipping.js';
import { businessWindow, orderLeadTime } from '../server/delivery-window.js';
import { merchandiseGrams } from '../server/mainland-rate.js';

const quote = (pairs, freeDelivery=false, postalCode='28001') => nationalShippingQuote({
  postalCode, freeDelivery, productsCents:25000,
  lines:pairs.map(([,qty],i)=>({variantId:String(i),productId:'p',qty})),
  variants:pairs.map(([label],i)=>({variant_id:String(i),product_id:'p',label})),
  quoteOptions:async()=>[]
});
test('national tariff counts 100 g per unknown unit without inferring mass from dimensions or volume',async()=>{
  for (const [pairs, cents] of [
    [[['15 кг',1],['переноска',3],['40 × 50 см',2]],999],
    [[['18 л',5]],999],[[['10 kg',2],['bed',5]],1499],
    [[['10 kg',2],['1 г',1]],1499],[[['16 кг',2]],1499],
    [[['16 кг',2],['1 г',1]],undefined],[[['10 кг',3],['20 × 14 г',8]],undefined]
  ]) assert.equal((await quote(pairs)).deliveryCents,cents);
  assert.equal((await quote([['10 кг',3]],true)).deliveryCents,0);
  assert.equal((await quote([['11 кг',3]],true)).reason,'mainland_over_32kg');
  assert.equal((await quote([['11 кг',3]],false,'07001')).available,false);
  assert.equal(merchandiseGrams({label:'M - 6-11 кг, 30-50 см'}),0);
  assert.equal(merchandiseGrams({label:'до 12 кг'}),0);
  assert.equal(merchandiseGrams({label:'10 л / 6,25 кг'}),6250);
  assert.equal(merchandiseGrams({label:'Короб 15 × 60 г'}),900);
  assert.equal(merchandiseGrams({package_weight_kg:'0.672',label:'4 × 14 г'}),672);
});
test('Uniko 18 L: 2, 3, 4 and 5 packs',async()=>{
  const variantId='cat-litter-uniko-tofu-18l-pack';
  for(const [qty,cents] of [[2,999],[3,1499],[4,1499],[5,undefined]]) {
    const rate=await nationalShippingQuote({postalCode:'41001',productsCents:15000,
      lines:[{variantId,productId:'p',qty}],variants:[{variant_id:variantId,product_id:'p',label:'18 л'}]});
    assert.equal(rate.deliveryCents,cents);
    assert.equal(rate.available,qty<=4);
  }
});
test('stock, replenishment and special orders',()=>{
  const stock={productId:'a',sourceMode:'on_hand'}, other={productId:'b',sourceMode:'open_order'};
  assert.deepEqual(orderLeadTime([stock],'local'),[0,0]);
  assert.deepEqual(orderLeadTime([stock,other],'local'),[2,3]);
  assert.deepEqual(orderLeadTime([stock,other],'national','29001'),[2,5]);
  assert.deepEqual(orderLeadTime([stock],'national','29001'),[2,5]);
  assert.equal(orderLeadTime([stock,{productId:'cats-atelier-01'}],'national','29001'),null);
});
test('Madrid clock, Friday cutoff, Christmas and New Year',()=>{
  assert.deepEqual(businessWindow('2026-12-18T16:00:00Z',[2,3]),{
    processing:'2026-12-21',from:'2026-12-23',to:'2026-12-24'});
  assert.equal(businessWindow('2026-12-18T15:59:00Z',[2,3]).from,'2026-12-22');
  assert.equal(businessWindow('2026-12-24T11:00:00Z',[1,2]).from,'2026-12-28');
  assert.equal(businessWindow('2026-12-31T16:00:00Z',[1,2]).to,'2027-01-07');
});

test('Valencia stock follows local calendar days through weekends, holidays and DST',()=>{
  for (const [at,date] of [['2026-12-24T16:00:00Z','2026-12-25'],['2026-12-25T10:00:00Z','2026-12-25'],
    ['2026-12-25T16:01:00Z','2026-12-26'],['2027-07-14T14:59:59Z','2027-07-14'],['2027-07-14T15:00:00Z','2027-07-15']])
    assert.deepEqual(businessWindow(at,[0,0]),{processing:date,from:date,to:date});
});

test('national uses 100 g per unknown unit, even across several lines, and never for carrier weight',async()=>{
  const {mainlandRate}=await import('../mainland-rate.js');
  const {cartParcel}=await import('../server/national-shipping.js');
  const variants=['cat-litter-uniko-tofu-18l-pack','toy','bed'].map(variant_id=>({product_id:'p',variant_id}));
  const lines=qty=>variants.map(({variant_id},i)=>({productId:'p',variantId:variant_id,qty:[4,7,qty][i]}));
  const exact=mainlandRate(lines(5),variants,false);
  assert.equal(exact.grams,32000);
  assert.equal(exact.estimatedUnits,12);
  assert.equal(exact.deliveryCents,1499);
  const over=mainlandRate(lines(6),variants,true);
  assert.equal(over.available,false);
  assert.equal(over.excessGrams,100);
  assert.equal(cartParcel(lines(5),variants).available,false);
  assert.equal((await quote([['19,9 кг',1],['миска',1]])).deliveryCents,999);
  assert.equal((await quote([['19,9 кг',1],['миска',2]])).deliveryCents,1499);
  assert.equal((await quote([['32 кг',1],['1 л',1]],false,'35001')).available,false);
});
