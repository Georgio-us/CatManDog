import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { deliveryText, deliveryBadge, deliveryDetail, refreshDelivery } from '../delivery-display.js';
import { listingAvailability } from '../storefront-availability.js';

const stock = {saleStatus:'available',pickupAvailable:true};
const supplier = {...stock,pickupAvailable:false};
const listing = (...skus) => listingAvailability({id:'yagu-donut-pana'},skus,'ru');
test('mixed families promote a stocked option only on the family card',()=>{
  assert.match(deliveryBadge(listing(supplier,stock),'ru',String),/Доставка (сегодня|завтра) · Валенсия/);
  assert.equal(deliveryBadge(listing(supplier),'ru',String),'');
  assert.match(deliveryBadge(listing({...stock,saleStatus:'preorder'}),'ru',String),/Под заказ/);
  assert.match(deliveryBadge(listing({...stock,saleStatus:'unavailable'}),'ru',String),/Недоступно/);
  assert.match(deliveryDetail(listing(supplier),'ru'),/2–3 рабочих дня/);
});
for (const [locale,today,tomorrow,city] of [['es','Entrega hoy','Entrega mañana','València'],['ru','Доставка сегодня','Доставка завтра','Валенсия'],['uk','Доставка сьогодні','Доставка завтра','Валенсія']]) {
  test('Valencia cutoff, midnight, DST and quantity in '+locale,()=>{
    const doc = new JSDOM(deliveryBadge(listing(stock),locale,String)+deliveryDetail(listing(stock),locale)+'<span id="detail-qty">1</span>').window.document;
    for(const [time,label] of [['2026-12-23T15:59:59Z',today],['2026-12-23T16:00:00Z',tomorrow],['2026-12-23T23:00:00Z',today],['2027-07-14T15:00:00Z',tomorrow]]) {
      refreshDelivery(doc,locale,new Date(time));
      assert.equal(doc.querySelector('span').textContent,label+' · '+city);
      assert.equal(deliveryText(locale,'badge',new Date(time)),label+' · '+city);
      assert.ok(doc.querySelector('strong').textContent.toLowerCase().includes(label.split(' ')[1]));
      assert.match(doc.querySelector('strong').textContent,/17:00.*2–5/);
    }
    doc.querySelector('#detail-qty').textContent='2';
    refreshDelivery(doc,locale);
    assert.doesNotMatch(doc.querySelector('strong').textContent,/17:00/);
  });
}
