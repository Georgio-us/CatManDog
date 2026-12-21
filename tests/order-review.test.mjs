import test from 'node:test';
import assert from 'node:assert/strict';
import {checkedReview} from '../server/order-review.js';
import {summarizeOrder} from '../server/order-operations.js';

const order={total_cents:5000,subtotal_cents:5000,discount_cents:0,delivery_cents:0};
const body={version:0,fee:100,delivery:550,purchase:null,source:'carrier quote',estimated:true};
const item={sku:'a',variant_id:'a',quantity:1,verified_total_cost_cents:3000,verified_quantity:1};
test('replace estimate without adding a second cost',()=>{
  const cost_review=checkedReview(order,body,[item],0);
  const updated={...order,cost_review,stripe_fee_cents:100};
  assert.equal(summarizeOrder(updated,[item]).salesMargin.resultCents,1350);
  assert.throws(()=>checkedReview(updated,body,[item],0));
  const final=checkedReview(updated,{...body,version:1,delivery:500,estimated:false},[item],0);
  assert.equal(summarizeOrder({...updated,cost_review:final},[item]).salesMargin.resultCents,1400);
});
test('single unit purchase replaces quote only for the same SKU',()=>{
  const cost_review=checkedReview(order,{...body,delivery:null,purchase:3150,variant:'a'},[item],0);
  assert.equal(summarizeOrder({...order,cost_review},[item]).purchaseTotalCents,3150);
  assert.equal(summarizeOrder({...order,cost_review},[{...item,variant_id:'b'}]).purchaseTotalCents,3000);
  assert.throws(()=>checkedReview(order,body,[item],1));
  assert.throws(()=>checkedReview({...order,stripe_fee_cents:98},body,[item],0));
});
