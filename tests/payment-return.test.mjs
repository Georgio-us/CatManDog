import test from 'node:test';
import assert from 'node:assert/strict';
import { createPaymentReturn } from '../payment-return.js';
import { paymentResult, paymentHelp } from '../payment-return-ui.js';
import { deliveryConfirmation } from '../delivery-confirmation.js';
import { businessWindow, orderLeadTime } from '../server/delivery-window.js';

const order = {number:'SIM-001', totalCents:13397, paymentStatus:'pending'};
const response = data => ({ok:true, json:async()=>data});
const tick = () => new Promise(resolve=>setImmediate(resolve));
const html = (session, language='ru') => paymentResult(session, {
  language, escape:String, icon:()=>'', money:String, supportEnabled:true, paidActions:''
});

test('one automatic retry confirms payment once and stops',async()=>{
  let calls=0, paid=0;
  const controller = createPaymentReturn({ delays:[1,1], render(){}, onPaid(){paid++;},
    request:async()=>response(++calls===1 ? order : {...order,paymentStatus:'paid'}) });
  const session=controller.watch('one');
  assert.equal(controller.watch('one'),session);
  await tick();
  await new Promise(resolve=>setTimeout(resolve,25));
  assert.equal(paid,1);
  assert.equal(session.timer,null);
  await controller.refresh();
  assert.equal(calls,2);
  assert.doesNotMatch(html(session), /data-payment-refresh/);
});

test('manual retry survives failure with known amount, no duplicate requests, and a help link',async()=>{
  let calls=0;
  const controller=createPaymentReturn({delays:[], render(){},onPaid:assert.fail,
    request:async()=>++calls===1 ? response(order) : {ok:false}});
  const session=controller.watch('one');
  await tick();
  await Promise.all([controller.refresh(),controller.refresh()]);
  assert.equal(calls,2);
  assert.equal(session.error,true);
  for (const language of ['ru','uk','es']) {
    const view=html(session,language);
    assert.match(view,/support\?order=SIM-001/);
    assert.match(view,/133.97/);
    assert.match(view,/data-payment-refresh/);
    if(language!=='ru')assert.doesNotMatch(view,/Сумма|Не удалось/);
  }
  assert.match(paymentHelp(false,order.number,'es'),/mailto:support@catmandog.es\?subject=SIM-001/);
});

test('ignores late responses after changing order or leaving the page',async()=>{
  const requests=[];
  const controller=createPaymentReturn({render:assert.fail,onPaid:assert.fail,
    request:(_,opts)=>new Promise(resolve=>requests.push({resolve,signal:opts.signal}))});
  controller.watch('one');
  controller.watch('two');
  controller.stop();
  for(const entry of requests) {
    assert.equal(entry.signal.aborted,true);
    entry.resolve(response({...order,paymentStatus:'paid'}));
  }
  await tick();
});

test('failed payment stops checking and never displays paid delivery',async()=>{
  const controller=createPaymentReturn({render(){},onPaid:assert.fail,
    request:async()=>response({...order,paymentStatus:'failed'})});
  const session=controller.watch('one');
  await tick();
  assert.match(html(session),/Оплата не прошла/);
  assert.doesNotMatch(html(session),/data-payment-refresh|Ожидаемая доставка/);
  assert.equal(session.timer,null);
});

test('real calendar ranges, local stock, missing dates and special orders',()=>{
  const at='2026-12-23T17:00:00Z';
  const delivery=(mode,sourceMode)=>({mode,businessWindow:businessWindow(at,orderLeadTime([{sourceMode}],mode,'28013'))});
  const national=delivery('national','on_hand');
  assert.equal(national.businessWindow.from,'2026-12-29');
  assert.equal(national.businessWindow.to,'2027-01-04');
  for(const language of ['ru','uk','es']){
    const value=deliveryConfirmation(national,language).value;
    assert.match(value,/29.*2026.*4.*2027/);
    const stock=deliveryConfirmation(delivery('local','on_hand'),language);
    assert.match(stock.value,/24/);
    assert.ok(stock.note);
    const standard=deliveryConfirmation(delivery('local','supplier'),language);
    assert.match(standard.value,/29.*30/);
    assert.doesNotMatch(deliveryConfirmation({mode:'local',estimateBusinessDays:[0,0]},language).value,/0/);
    assert.doesNotMatch(deliveryConfirmation({...national,specialOrder:true},language).value,/2026/);
    assert.match(deliveryConfirmation({mode:'national',estimateBusinessDays:[2,5]},language).value,/2–5/);
  }
});

test('confirmation email uses the same dates as the paid screen in all storefront languages', async () => {
  const { sendOrderConfirmation } = await import('../server/email.js');
  const saved = process.env;
  process.env = {...saved, APP_ENV:'test', RESEND_API_KEY:'fake', RESEND_FROM:'test@example.com', PUBLIC_BASE_URL:'https://example.com'};
  try {
    for (const locale of ['ru','uk','es']) {
      for (const [mode,range] of [['local',[0,0]],['local',[2,3]],['national',[2,5]]]) {
        const delivery = {mode, estimateBusinessDays:range, businessWindow:businessWindow('2026-12-23T17:00:00Z',range)};
        const {label,value} = deliveryConfirmation(delivery,locale);
        let body;
        await sendOrderConfirmation({locale,number:'TEST',email:'test@example.com',delivery_preference:delivery,
          subtotal_cents:1000,discount_cents:0,delivery_cents:499,total_cents:1499},[],async (_,options)=>{
          body=JSON.parse(options.body);
          return {ok:true};
        });
        for (const text of [body.html,body.text,html({order:{...order,paymentStatus:'paid',delivery}},locale)]) {
          assert.ok(text.includes(label) && text.includes(value));
          assert.doesNotMatch(text,/0-0 (раб|роб|días)/);
        }
      }
    }
  } finally { process.env = saved; }
});
