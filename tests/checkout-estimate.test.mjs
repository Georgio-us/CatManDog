import test from 'node:test';
import assert from 'node:assert/strict';
import { checkoutEstimate } from '../checkout-estimate.js';

const item = {productId:'food', variantId:'p', variant:'10 kg', name:'Food',
  price:25, qty:2, pickupAvailable:true, saleStatus:'available'};
const options = {language:'ru', escape:String, localArea:'Валенсия', ready:new Set(['p']),
  now:new Date('2026-12-23T15:59:00Z')};
const national = (items, promo, postcode='28013') =>
  checkoutEstimate(items, promo, {deliveryRegion:'national', postcode}, options);

test('estimate separates mainland weight, island subtotal and coupon eligibility', () => {
  const coupon = {freeShipping:true};
  const discounted = {...item,offerPercent:7};
  assert.equal(national([item]).cents, 999);
  assert.equal(national([{...item, qty:3}]).cents, 1499);
  assert.equal(national([discounted], coupon).cents, 999);
  assert.equal(national([discounted, {...item, variantId:'regular', qty:1}], coupon).cents, 0);
  assert.equal(national([{...item, qty:4}], coupon).cents, undefined);
  assert.equal(national([item], null, '07001').cents, 399);
  assert.equal(national([item], coupon, '07001').cents, 0);
});

test('local stock switches at 17:00 Madrid time without changing the price', () => {
  const local = now => checkoutEstimate([item], null, {deliveryRegion:'local'}, {...options, now});
  assert.match(local(options.now).timing, /Сегодня/);
  const after = local(new Date('2026-12-23T16:00:00Z'));
  assert.equal(after.timing,'Завтра');
  assert.equal(after.cents,499);
});
