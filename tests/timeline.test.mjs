import test from 'node:test';
import assert from 'node:assert/strict';
import {sanitizeAction} from '../server/timeline.js';
import {orderAlertText,sendTelegramVisitAlert,sendTelegramOrderAlert} from '../server/telegram.js';

const id=crypto.randomUUID();
const env={TELEGRAM_CHAT_ID:'123',TELEGRAM_BOT_TOKEN:'123:fake'};
test('timeline accepts only known events, public routes, no free text or checkout data',()=>{
  assert.equal(sanitizeAction({id,kind:'purchase'}),null);
  const x=sanitizeAction({id,kind:'search',page:'/#/checkout?address=private',detail:'private',
    sku:'private@example.com',value:'private',qty:5});
  assert.equal(x.qty,5);
  assert.doesNotMatch(JSON.stringify(x),/private/);
  assert.equal(sanitizeAction({id,kind:'quantity',page:'/#/pickup-cart'}).page,'/#/pickup-cart');
});
test('visit button leads to admin through opaque display ID',async()=>{
  let body;
  await sendTelegramVisitAlert({page:'/',timelineId:id,cartId:'private'},async(_,options)=>{
    body=JSON.parse(options.body);return {ok:true,json:async()=>({ok:true})};
  },env);
  assert.equal(body.reply_markup.inline_keyboard[0][0].url,'https://catmandog.es/admin/#session='+id);
  assert.doesNotMatch(JSON.stringify(body),/private/);
});
test('order lines reflect saved prices and discounts, long receipts keep every item',async()=>{
  const item={name:'ACANA',label:'4,5 кг',qty:2,unit:4000,offer:5,mode:'on_hand'};
  const order={number:'CMD-1234',items:[item,{name:'Snack',qty:1,unit:100,coupon:10}],
    subtotal_cents:8100,delivery_cents:399,discount_cents:10,total_cents:8489};
  const text=orderAlertText(order);
  assert.match(text,/ACANA · 4,5 кг · со склада\n2 × 40,00 € = 80,00 € · акция -5%/);
  assert.match(text,/Скидка по купону: -0,10 €\nДоставка: 3,99 €\nСумма: 84,89 €/);
  const chunks=[];
  await sendTelegramOrderAlert({...order,items:Array(120).fill(item)},async(_,options)=>{
    chunks.push(JSON.parse(options.body).text);return {ok:true,json:async()=>({ok:true})};
  },env);
  assert.ok(chunks.length>1 && chunks.every(c=>c.length<=4096));
  assert.equal(chunks.join('').match(/ACANA/g).length,120);
});
