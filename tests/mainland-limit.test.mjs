import test from 'node:test';
import assert from 'node:assert/strict';
import {weightDestination,weightMessage} from '../mainland-limit.js';
import {createCheckoutUI} from '../checkout-ui.js';

test('postal prefix 46 needs full verification and all other zones enforce the weight limit',()=>{
  for (const postcode of ['46002','46950']) assert.equal(weightDestination(postcode),'check-local');
  for (const postcode of ['07001','35001','38001','51001','52001']) assert.equal(weightDestination(postcode),'blocked');
  for (const postcode of ['28013','41001','29001']) assert.equal(weightDestination(postcode),'blocked');
  for (const postcode of ['','00000','53000','46']) assert.equal(weightDestination(postcode),'invalid');
});

test('32 kg is inclusive and overweight checkout never asks for contact details first',()=>{
  let qty=12;
  const ui=createCheckoutUI({escape:String, icon:()=>'', money:String, imageBlock:()=>'', getItems:()=>[
    {productId:'tofu',variantId:'cat-litter-uniko-tofu-18l-pack',name:'Uniko',variant:'18 л',qty:4,price:22.99},
    {productId:'accessory',variantId:'bowl',name:'Bowl',variant:'250 ml',qty,price:2}
  ], isReady:()=>true, getPromo:()=>null,render:()=>{}});
  assert.match(ui.page(),/name="email"/);
  qty++;
  const html=ui.page();
  assert.match(html,/data-weight-form/);
  assert.doesNotMatch(html,/name="(name|email|phone)"/);
  for (const lang of ['ru','es','uk']) {
    const {message,note}=weightMessage({grams:32100,estimatedUnits:13,excessGrams:100},lang);
    assert.ok(message.includes('32,1'));
    assert.ok(note.includes('13 × 100'));
  }
  qty--;
  assert.doesNotMatch(ui.page(),/data-weight-form/);
});
