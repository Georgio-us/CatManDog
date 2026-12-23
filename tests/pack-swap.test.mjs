import { createBasketController } from '../basket-controller.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {packPlans,packPanel} from '../pack-swap.js';
import {basketGroups} from '../live-basket-ui.js';

const sku=(id,kg,price,stock)=>({id,label:kg+' кг',price,packageWeightKg:kg,pickupAvailable:stock,
  serverPriceConfirmed:true,serverAvailableForCart:true,saleStatus:'available'});
const kitten = {id:'kitten',name:'Kitten',category:'Корм',variants:[
  sku('two',2,29.99,true),sku('four',4,49.99,true),sku('ten',10,93.99,false)]};
const cart=(...ids)=>ids.map(id=>({productId:kitten.id,variantId:id,qty:1}));
const make=(items,product=kitten)=>basketGroups(items,[product]).entries;
const plans=(entries,promo,ready)=>packPlans(entries,promo,ready,'ru',new Date()).plans;

test('pack preview uses same product, closest weight and recomputes local free threshold',()=>{
  const items=cart('two','ten');
  const entries=make(items);
  const result=plans(entries);
  assert.equal(result.length,1);
  assert.equal(result[0].updated.variantId,'four');
  assert.equal(result[0].before,123.98);
  assert.equal(result[0].totals.delivery,4.99);
  assert.equal(result[0].totals.total,84.97);
  assert.deepEqual(result[0].verify,[['two',1,2999,0],['four',1,4999,0]]);
  assert.equal(items[1].variantId,'ten');
  assert.deepEqual(plans(make(cart('ten'))).map(x=>x.target.id),['four','two']);
});

test('no fast delivery offer if another line is slow or special, or replacement is unsafe',()=>{
  const mixed=structuredClone(kitten);
  mixed.variants[0].pickupAvailable=false;
  for(const saleStatus of ['available','preorder']){
    mixed.variants[0].saleStatus=saleStatus;
    assert.equal(plans(make(cart('two','ten'),mixed)).length,0);
  }
  for(const field of [{category:'Мебель'},{name:'Veterinary Renal'}])
    assert.equal(plans(make(cart('ten'),{...kitten,...field})).length,0);
  const unavailable=structuredClone(kitten);
  unavailable.variants[0].serverPriceConfirmed=false;
  unavailable.variants[1].saleStatus='unavailable';
  assert.equal(plans(make(cart('ten'),unavailable)).length,0);
  assert.equal(plans(make(cart('two'))).length,0);
});

test('offer, coupon and special free shipping use the replacement price',()=>{
  const product=structuredClone(kitten);
  product.variants[1].offerPercent=7;
  const [four,two]=plans(make(cart('ten'),product),{percent:10,freeShipping:true});
  assert.equal(four.totals.total,54.98);
  assert.equal(two.totals.total,26.99);
  assert.deepEqual(four.verify,[['four',1,4999,7]]);
});

test('multiple units require confirmed stock, keep quantity and solve mainland weight limit',()=>{
  const entries=make([{...cart('ten')[0],qty:4}]);
  assert.equal(plans(entries).length,0);
  assert.equal(plans(entries,null,new Set()).length,0);
  const [plan]=plans(entries,null,new Set(['four']));
  assert.equal(plan.updated.qty,4);
  assert.equal(plan.zone,'mainland');
  assert.equal(plan.totals.delivery,9.99);
  assert.equal(plan.totals.total,209.95);
  assert.equal(plans(make([{...cart('ten')[0],qty:9}]),null,new Set(['four'])).length,0);
});

test('Valencia local cutoff changes the offer, explicit undo and dismiss controls',()=>{
  const entries=make(cart('ten'));
  for(const [hour,phrase] of [[15,'сегодня'],[16,'завтра']]){
    const html=packPanel(entries,null,null,'ru',new Date('2026-12-23T'+hour+':00:00Z'),String,String,false);
    assert.ok(html.includes(phrase));
    assert.equal(html.includes('до 17:00'),hour===15);
    assert.ok(html.includes('data-pack-dismiss'));
  }
  assert.match(packPanel(entries,null,null,'ru',new Date(),String,String,true),/data-pack-undo/);
});

function setupController(checkReady) {
  const items = cart('two','ten');
  const slot = { querySelector: () => ({}), querySelectorAll: () => [] };
  const button = { dataset:{packSwap:'0',packId:'four'}, isConnected:true,
    closest: () => slot, hasAttribute: () => false };
  const controller = createBasketController({
    app:{querySelector:()=>null}, products:[kitten], getCart:()=>items,
    getRecurring:()=>null, checkoutPromo:()=>null, route:()=>({path:'/cart'}),
    locale:()=> 'ru', hideToast(){}, persist(){}, render(){}, checkReady
  });
  return { items, controller, button, click:()=>controller.click({target:{closest:()=>button}}) };
}

test('verified swap can be undone without changing other items', async () => {
  const {items, button, controller, click} = setupController(async () => ['two','four']);
  await click();
  assert.equal(items[1].variantId, 'four');
  assert.ok(controller.panelState().packUndo);
  button.hasAttribute = attr => attr === 'data-pack-undo';
  await click();
  assert.deepEqual(items, cart('two','ten'));
  assert.equal(controller.panelState().packUndo, null);
});

test('partial availability or a late response cannot replace a pack', async () => {
  const partial = setupController(async () => ['two']);
  await partial.click();
  assert.deepEqual(partial.items, cart('two','ten'));
  let resolve;
  const pending = setupController(() => new Promise(done => { resolve = done; }));
  const result = pending.click();
  pending.items[0].qty++;
  resolve(['two','four']);
  await result;
  assert.equal(pending.items[1].variantId, 'ten');
  assert.equal(pending.items[0].qty, 2);
  assert.equal(pending.controller.panelState().packUndo, null);
});
