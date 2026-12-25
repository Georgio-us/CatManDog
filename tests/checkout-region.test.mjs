import test from 'node:test';
import assert from 'node:assert/strict';
import { changeDeliveryRegion } from '../checkout-draft.js';
import { createCheckoutUI } from '../checkout-ui.js';

test('region change separates door instructions and street from shared contact and promo', () => {
  const values = { name:'Test', promoCode:'EXAMPLE', city:'Sevilla', postcode:'41001',
    street:'Calle Uno', building:'1', apartment:'A', note:'door A', deliveryRegion:'local', deliveryMode:'national' };
  const local = changeDeliveryRegion(values, 'national');
  assert.deepEqual(local.values, { name:'Test', promoCode:'EXAMPLE', deliveryRegion:'local', deliveryMode:'local',
    city:'València', postcode:'', street:'', building:'', apartment:'', note:'' });
  const national = changeDeliveryRegion({ ...local.values, deliveryRegion:'national', name:'Updated', street:'Calle Dos' },
    'local',local.alternate);
  assert.deepEqual(national.values,{ ...values, deliveryRegion:'national', name:'Updated' });
  assert.equal(national.alternate.address.street,'Calle Dos');
});

test('delivery form restores the correct postcode and never transfers another account’s address', t => {
  const original = globalThis.FormData;
  t.after(() => { globalThis.FormData = original; });
  globalThis.FormData = class {
    constructor(form) { this.values = form.values; }
    entries() { return Object.entries(this.values); }
    has(key) { return key in this.values; }
  };
  let profile = { accountId:'A', deliveryRegion:'local' };
  const ui = createCheckoutUI({ escape:String, icon:()=>'', money:String, imageBlock:()=>'',
    getItems:()=>[{productId:'test',name:'Test',qty:1,price:10}], isReady:()=>true,
    getPromo:()=>null, getCheckoutProfile:()=>profile, render:()=>{} });
  function switchTo(value,city,postcode) {
    ui.change({name:'deliveryRegion',value,form:{values:{city,postcode,deliveryRegion:value}}});
    return ui.page();
  }
  assert.doesNotMatch(switchTo('national','València','46001'),/value="46001"/);
  const local = switchTo('local','Sevilla','41001');
  assert.match(local,/value="46001"/);
  assert.doesNotMatch(local,/value="41001"/);
  assert.match(switchTo('national','València','46001'),/value="41001"/);
  profile = { accountId:'B', deliveryRegion:'national' };
  ui.page();
  assert.doesNotMatch(switchTo('local','Madrid','28001'),/value="(46001|41001)"/);
});
