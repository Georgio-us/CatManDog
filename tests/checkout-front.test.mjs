import test from 'node:test';
import assert from 'node:assert/strict';

import { checkoutTotals, deliveryTiming, availableDeliverySlots, validateCheckout } from '../checkout-model.js';
import { isCheckoutPhone } from '../checkout-phone.js';
import { createCheckoutUI } from '../checkout-ui.js';

test('checkout rejects a phone made of letters while accepting common phone formats', () => {
  for (const phone of ['abcdef', 'abc34600000000', '60000', '++34600000000', '1234567890123456']) {
    assert.equal(isCheckoutPhone(phone), false, phone);
    assert.match(validateCheckout({ name: 'Ana', email: 'ana@example.es', phone }), /Введите номер телефона/);
  }
  for (const phone of ['600 000 000', '+34 600 000 000', '0034 600 000 000', '(600) 000-000', '+380 50 123 4567'])
    assert.equal(isCheckoutPhone(phone), true, phone);
});

test('delivery fee follows the discounted total and free delivery coupon', () => {
  assert.equal(checkoutTotals([{ price: 48.99, qty: 1 }]).delivery, 3.99);
  assert.equal(checkoutTotals([{ price: 49, qty: 1 }]).delivery, 0);
  assert.equal(checkoutTotals([{ price: 50, qty: 1 }], { code: 'WELCOME10', percent: 10 }).total, 48.99);
  assert.equal(checkoutTotals([{ price: 10, qty: 1 }], { freeShipping: true }).delivery, 0);
  assert.deepEqual(checkoutTotals([{ price: 36.31, qty: 2 }]).total, 72.62);
});

test('Valencia delivery timing has a two-hour lead and crosses midnight', () => {
  const afternoon = deliveryTiming(new Date('2026-10-19T13:00:00Z'));
  assert.deepEqual(afternoon, { today: '2026-10-19', date: '2026-10-19', time: '17:00', todayAvailable: true });
  const late = deliveryTiming(new Date('2026-10-19T21:30:00Z'));
  assert.deepEqual(late, { today: '2026-10-19', date: '2026-10-20', time: '02:00', todayAvailable: false });
});

test('ordinary delivery begins tomorrow in Valencia with two requested windows', () => {
  const morning = new Date('2026-11-06T07:00:00Z');
  const afterFirst = new Date('2026-11-06T09:00:00Z');
  const afterLast = new Date('2026-11-06T18:00:00Z');
  for (const now of [morning, afterFirst, afterLast]) {
    const slots = availableDeliverySlots(now, 1);
    assert.deepEqual(slots.map(slot => slot.window), ['10-14', '14-20']);
    assert.equal(slots[0].date, '2026-11-07');
    assert.equal(slots[0].day, 1);
  }
  const values = { name:'Антон',email:'anton@example.com',phone:'+34 600 000 000',
    city:'València',postcode:'46001',street:'Carrer de la Pau',building:'12',
    deliveryMode:'slot',deliverySlot:'2026-11-06|10-14' };
  assert.match(validateCheckout(values, morning), /доступный интервал/);
  assert.equal(validateCheckout({ ...values, deliverySlot: '2026-11-07|10-14' }, afterFirst), null);
  assert.equal(validateCheckout({ ...values, deliveryMode:'preorder' }, afterLast), null);
});

test('checkout requires a complete city address and a future requested time', () => {
  const now = new Date('2026-10-19T13:00:00Z');
  const valid = { name: 'Антон', email: 'anton@example.com', phone: '+34 600 000 000',
    city: 'València', postcode: '46001', street: 'Carrer de la Pau', building: '12', deliveryMode: 'soon' };
  assert.match(validateCheckout(valid, now), /Нужно срочно/);
  assert.match(validateCheckout({ ...valid, postcode: '4600' }, now), /пять|пяти/);
  assert.match(validateCheckout({ ...valid, city: '' }, now), /город/);
  assert.match(validateCheckout({ ...valid, postcode: '28001' }, now), /индекс.*Валенсия/);
  assert.match(validateCheckout({ ...valid, deliveryMode: 'scheduled', deliveryDate: '2026-10-19', deliveryTime: '18:00' }, now), /завтрашнего/);
  assert.equal(validateCheckout({ ...valid, deliveryMode: 'scheduled', deliveryDate: '2026-10-20', deliveryTime: '18:00' }, now), null);
});

test('Valencia cart reaches delivery review without creating an order while payments are closed', () => {
  const previous = { FormData: globalThis.FormData, location: globalThis.location };
  const slot = availableDeliverySlots(new Date())[0];
  const values = { name:'Антон', email:'anton@example.com', phone:'+34 600 000 000',
    deliveryRegion:'local', city:'València', postcode:'46001', street:'Carrer de la Pau',
    building:'12', deliveryMode:'slot', deliverySlot:`${slot.date}|${slot.window}` };
  let checkoutStarted = false;
  globalThis.location = { hash:'' };
  globalThis.FormData = class {
    constructor(form) { this.values = form.values; }
    entries() { return Object.entries(this.values)[Symbol.iterator](); }
    has(name) { return Object.hasOwn(this.values, name); }
  };
  try {
    const ui = createCheckoutUI({ escape:String, icon:() => '', money:value => `${value.toFixed(2)} €`,
      imageBlock:() => '', getItems:() => [{ productId:'rc-sterilised',
        variantId:'rc-sterilised-400g', name:'Royal Canin Sterilised 37',
        variant:'400 г', qty:1, price:5.13 }], isReady:() => true,
      getPromo:() => null, applyPromo:() => {}, render:() => { checkoutStarted = true; } });
    ui.change({ name:'deliveryRegion', value:'local', form:{ values:{ deliveryRegion:'local' } } });
    checkoutStarted = false;
    assert.match(ui.page(), new RegExp(slot.label));
    const error = { textContent:'' };
    ui.submit({ matches:selector => selector === '[data-checkout-form]', values,
      querySelector:() => error });
    assert.equal(error.textContent, '');
    assert.equal(location.hash, '/checkout/preview');
    const review = ui.previewPage();
    assert.match(review, /Royal Canin Sterilised 37/);
    assert.match(review, /400 г/);
    assert.match(review, /9\.12 €/);
    assert.match(review, /En este momento no aceptamos pedidos/);
    assert.match(review, /disabled>Перейти к оплате/);
    assert.doesNotMatch(review, /Заказ пока не создан/);
    assert.ok(review.indexOf('9.12 €') < review.indexOf('Перейти к оплате'));
    assert.equal(checkoutStarted, false);
  } finally {
    Object.assign(globalThis, previous);
  }
});

test('national checkout shows the approved customer delivery bands', () => {
  const previousFormData = globalThis.FormData;
  globalThis.FormData = class {
    entries() { return [['deliveryRegion', 'national']][Symbol.iterator](); }
    has() { return false; }
  };
  try {
    const ui = createCheckoutUI({ escape:String, icon:() => '', money:value => `${value.toFixed(2)} €`,
      imageBlock:() => '', getItems:() => [{ productId:'rc', variantId:'rc-2kg',
        name:'Royal Canin', variant:'2 кг', qty:1, price:29.09 }],
      isReady:() => true, getPromo:() => null, applyPromo:() => {}, render:() => {} });
    ui.change({ name:'deliveryRegion', value:'national', form:{} });
    const html = ui.page();
    assert.match(html, /Resto de España, incluidas las islas, Ceuta y Melilla/);
    assert.match(html, /9,99 € hasta 49 €, 3,99 € desde 49 €, gratis desde 99 €/);
    assert.doesNotMatch(html, /тариф по весу|условная коробка|без IVA/);
  } finally {
    globalThis.FormData = previousFormData;
  }
});

test('local checkout keeps a later delivery day selectable without showing every interval at once', () => {
  const originalFormData = globalThis.FormData;
  const later = availableDeliverySlots(new Date(), 7).find(slot => slot.day === 3);
  globalThis.FormData = class {
    entries() { return [['deliveryRegion', 'local'], ['deliveryDay', later.date],
      ['deliverySlot', `${later.date}|10-14`]][Symbol.iterator](); }
    has() { return false; }
  };
  try {
    const ui = createCheckoutUI({ escape: String, icon: () => '', money: value => `${value.toFixed(2)} €`,
      imageBlock: () => '', getItems: () => [{ productId: 'rc', variantId: 'rc-2kg',
        name: 'Royal Canin', variant: '2 кг', qty: 1, price: 29.09 }],
      isReady: () => true, getPromo: () => null, applyPromo: () => {}, render: () => {} });
    ui.change({ name: 'deliveryDay', form: {} });
    const html = ui.page();
    assert.match(html, new RegExp(`value="${later.date}" selected`));
    assert.match(html, new RegExp(`name="deliverySlot" value="${later.date}\\|10-14"`));
    assert.equal((html.match(/name="deliverySlot"/g) || []).length, 2);
    assert.doesNotMatch(html, /Xirivella|Ширівель|Ширивель|и рядом/i);
    assert.match(html, /mailto:support@catmandog\.es\?subject=Local%20delivery%20address/);
    assert.equal(validateCheckout({ name: 'Ana', email: 'ana@example.es', phone: '+34600000000',
      city: 'València', postcode: '46001', street: 'Carrer de la Pau', building: '1',
      deliveryMode: 'slot', deliverySlot: `${later.date}|10-14` }), null);
  } finally { globalThis.FormData = originalFormData; }
});

test('switching from urgent local delivery to national clears the urgent checkout state', () => {
  const originalFormData = globalThis.FormData;
  globalThis.FormData = class {
    entries() { return [['deliveryRegion', 'national'], ['urgent', 'yes']][Symbol.iterator](); }
    has() { return false; }
  };
  try {
    const ui = createCheckoutUI({ escape: String, icon: () => '', money: value => `${value.toFixed(2)} €`,
      imageBlock: () => '', getItems: () => [{ productId: 'rc', variantId: 'rc-2kg',
        name: 'Royal Canin', variant: '2 кг', qty: 1, price: 29.09 }],
      isReady: () => true, getPromo: () => null, applyPromo: () => {}, render: () => {} });
    ui.change({ name: 'deliveryRegion', value: 'national', form: {} });
    const html = ui.page();
    assert.match(html, /Envío a toda España/);
    assert.match(html, /<span>3<\/span>Оплата/);
    assert.doesNotMatch(html, /Оплата только после звонка|На следующем шаге проверьте и отправьте заявку/);
  } finally { globalThis.FormData = originalFormData; }
});

test('signed-in checkout pre-fills the saved address and saves updates only when selected', () => {
  const previous = { FormData: globalThis.FormData, location: globalThis.location };
  const slot = availableDeliverySlots(new Date())[0];
  const values = { name: 'Ana', email: 'ana@example.es', phone: '+34 600 000 000',
    deliveryRegion: 'local', city: 'València', postcode: '46001', street: 'Carrer de la Pau',
    building: '12', apartment: '2', deliveryMode: 'slot',
    deliverySlot: `${slot.date}|${slot.window}`, saveDetails: 'on' };
  let saved = null;
  globalThis.location = { hash: '' };
  globalThis.FormData = class {
    constructor(form) { this.values = form.values; }
    entries() { return Object.entries(this.values)[Symbol.iterator](); }
    has(name) { return Object.hasOwn(this.values, name); }
  };
  try {
    const ui = createCheckoutUI({ escape: String, icon: () => '', money: value => `${value.toFixed(2)} €`,
      imageBlock: () => '', getItems: () => [{ productId: 'rc', variantId: 'rc-400g',
        name: 'Royal Canin', variant: '400 г', qty: 1, price: 5.09 }],
      isReady: () => true, getPromo: () => null, applyPromo: () => {}, render: () => {},
      getCheckoutProfile: () => ({ accountId: 'account-1', name: 'Ana', email: 'ana@example.es',
        phone: '+34 600 000 000', deliveryRegion: 'local', postcode: '46001',
        street: 'Carrer de la Pau', building: '12', apartment: '2' }),
      saveCheckoutProfile: async profile => { saved = profile; } });
    const html = ui.page();
    assert.match(html, /name="email"[^>]*value="ana@example.es"/);
    assert.match(html, /name="postcode"[^>]*value="46001"/);
    assert.match(html, /name="saveDetails"/);
    const form = { matches: selector => selector === '[data-checkout-form]', values,
      querySelector: () => ({ textContent: '' }) };
    ui.submit(form);
    assert.equal(saved?.postcode, '46001');
    saved = null;
    delete values.saveDetails;
    ui.submit(form);
    assert.equal(saved, null);
  } finally { Object.assign(globalThis, previous); }
});

test('signing in from checkout keeps the address already typed by the guest', () => {
  const previousFormData = globalThis.FormData;
  let account = null;
  globalThis.FormData = class {
    constructor(form) { this.values = form.values; }
    entries() { return Object.entries(this.values)[Symbol.iterator](); }
    has() { return false; }
  };
  try {
    const ui = createCheckoutUI({ escape: String, icon: () => '', money: value => `${value.toFixed(2)} €`,
      imageBlock: () => '', getItems: () => [{ productId: 'rc', variantId: 'rc-400g',
        name: 'Royal Canin', variant: '400 г', qty: 1, price: 5.09 }],
      isReady: () => true, getPromo: () => null, applyPromo: () => {}, render: () => {},
      getCheckoutProfile: () => account });
    ui.capture({ values: { deliveryRegion: 'national', city: 'Madrid', postcode: '28001',
      name: 'Ana', email: 'ana@example.es', phone: '+34 600 000 000' } });
    account = { accountId: 'account-1', deliveryRegion: 'local', city: 'València',
      postcode: '46001', name: 'Saved user', email: 'saved@example.es' };
    const html = ui.page();
    assert.match(html, /name="city" value="Madrid"/);
    assert.match(html, /name="postcode"[^>]*value="28001"/);
    assert.match(html, /name="name"[^>]*value="Ana"/);
  } finally { globalThis.FormData = previousFormData; }
});

test('live checkout presents the exact variant without creating a fictitious order', () => {
  const ui = createCheckoutUI({ escape: String, icon: () => '', money: value => `${value.toFixed(2)} €`,
    imageBlock: () => '', getItems: () => [{ productId: 'rc-sterilised', variantId: 'rc-sterilised-4000g', name: 'Royal Canin Sterilised 37', variant: '4 кг', qty: 2, price: 36.31 }],
    isReady: () => true, getPromo: () => null, applyPromo: () => {}, render: () => {} });
  const html = ui.page();
  assert.match(html, /4 кг · 2 шт × 36\.31 €/);
  assert.match(html, /72\.62 €/);
  assert.match(html, /value="local" checked/);
  assert.match(html, /Удобный интервал · 3,99 €, бесплатно от 49 €/);
  assert.match(html, /name="city" value="València"/);
  assert.match(html, /Доставка по Валенсии/);
  assert.match(html, /Бесплатно/);
  assert.doesNotMatch(html, /после подключения (?:Stripe|сервера|отправки уведомлений)/);
  assert.doesNotMatch(html, /прототип|демонстрационный заказ/i);
  assert.match(ui.resultPage('accepted'), /Заказ не найден/);
  assert.match(ui.servicePage('return'), /не отправляется и не сохраняется/);
});

test('supplier items use the same preferred delivery flow as the rest of the basket', () => {
  const ui = createCheckoutUI({ escape: String, icon: () => '', money: value => `${value.toFixed(2)} €`,
    imageBlock: () => '', getItems: () => [{ productId: 'food', variantId: 'food-4kg', name: 'Корм',
      variant: '4 кг', qty: 1, price: 36.31, fulfillment: 'supplier' }],
    isReady: () => true, getCheckoutContext: () => ({ hasSupplier: true }), getPromo: () => null,
    applyPromo: () => {}, render: () => {} });
  const html = ui.page();
  assert.match(html, /Желаемое время доставки/);
  assert.match(html, /Доставка за 24-48 часов/);
  assert.match(html, /Нужно срочно/);
  assert.doesNotMatch(html, /Срок согласуем отдельно/);
});

test('checkout restores local and national reviews across reload and payment cancellation', async () => {
  const previous = { FormData: globalThis.FormData, location: globalThis.location,
    sessionStorage: globalThis.sessionStorage, fetch: globalThis.fetch };
  const storage = new Map();
  const slot = availableDeliverySlots(new Date())[0];
  const values = { name: 'Ana', email: 'ana@example.es', phone: '+34 600 000 000',
    deliveryRegion: 'local', city: 'València', postcode: '46001', street: 'Carrer de la Pau',
    building: '12', deliveryMode: 'slot', deliverySlot: `${slot.date}|${slot.window}`,
    note: 'Delivery note', promoCode: 'TEST10' };
  globalThis.location = { hash: '' };
  globalThis.sessionStorage = {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key)
  };
  globalThis.FormData = class {
    constructor(form) { this.values = form.values; }
    entries() { return Object.entries(this.values)[Symbol.iterator](); }
    has(name) { return Object.hasOwn(this.values, name); }
  };
  try {
    const items = [{ productId: 'rc', variantId: 'rc-400g', name: 'Royal Canin',
      variant: '400 г', qty: 1, price: 10 }];
    let profile = null;
    const create = () => createCheckoutUI({
      escape: String, icon: () => '', money: value => `${value.toFixed(2)} €`, imageBlock: () => '',
      getItems: () => items, getCheckoutProfile: () => profile, isReady: () => true, render: () => {},
      getPromo: () => ({ code: 'TEST10', percent: 10 }), applyPromo: () => {}
    });
    const form = { values, matches: selector => selector === '[data-checkout-form]',
      querySelector: () => ({ textContent: '' }) };
    create().capture(form);
    assert.match(create().page(), /name="email"[^>]*value="ana@example.es"/);
    assert.match(create().page(), /name="promoCode"[^>]*value="TEST10"/);
    create().submit(form);
    assert.equal(location.hash, '/checkout/preview');
    const restored = create();
    assert.match(restored.previewPage(), /Carrer de la Pau, 12, 46001 València/);
    assert.match(restored.previewPage(), /Delivery note/);
    assert.match(restored.previewPage(), /TEST10/);
    assert.match(restored.resultPage('failed'), /href="#\/checkout\/preview"/);
    items[0].qty = 2;
    assert.doesNotMatch(restored.resultPage('failed'), /href="#\/checkout\/preview"/);
    assert.match(restored.page(), /name="email"[^>]*value="ana@example.es"/);
    profile = { accountId: 'another-account', email: 'another@example.es' };
    const otherAccount = create();
    assert.doesNotMatch(otherAccount.page(), /ana@example\.es/);
    assert.match(otherAccount.page(), /another@example\.es/);

    profile = null;
    items[0].qty = 1;
    globalThis.fetch = async path => {
      assert.equal(path, '/api/checkout/shipping-quote');
      return Response.json({ available: true, deliveryCents: 999 });
    };
    create().submit({ ...form, values: { ...values, deliveryRegion: 'national', deliveryMode: 'national',
      city: 'Madrid', postcode: '28001' } });
    await new Promise(resolve => setImmediate(resolve));
    const national = create().previewPage();
    assert.match(national, /28001 Madrid/);
    assert.match(national, /18\.99 €/);
  } finally { Object.assign(globalThis, previous); }
});
