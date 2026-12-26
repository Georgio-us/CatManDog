import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createStripeCheckout, stripeMode, stripeReady, verifyStripeEvent } from '../server/stripe.js';
import { handleApi } from '../server/api.js';

function withStripeEnv(fn) {
  const names = ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'PUBLIC_BASE_URL'];
  const prior = Object.fromEntries(names.map(name => [name, process.env[name]]));
  process.env.STRIPE_SECRET_KEY = 'sk_test_example';
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_example';
  process.env.PUBLIC_BASE_URL = 'https://catmandog.es/';
  return Promise.resolve().then(fn).finally(() => {
    for (const name of names) {
      if (prior[name] === undefined) delete process.env[name];
      else process.env[name] = prior[name];
    }
  });
}

test('Stripe session uses only server order total and an idempotency key', () => withStripeEnv(async () => {
  assert.equal(stripeReady(), true);
  let request;
  const order = { id: '9d8eb25b-c75b-4ed6-bf6a-a34b94385141', number: 'CMD-10001',
    email: 'buyer@example.com', subtotal_cents: 5318, discount_cents: 400,
    delivery_cents: 399, delivery_mode: 'national', total_cents: 5317,
    items: [{ name: 'Корм', variantLabel: '2 кг', qty: 2, lineCents: 5318 }] };
  const session = await createStripeCheckout(order, 'es', async (url, options) => {
    request = { url, options, params: new URLSearchParams(options.body) };
    return { ok: true, async json() { return { id: 'cs_test_123',
      url: 'https://checkout.stripe.com/c/pay/cs_test_123', amount_total: 5317,
      currency: 'eur', expires_at: 1780000000 }; } };
  });
  assert.equal(session.id, 'cs_test_123');
  assert.equal(request.url, 'https://api.stripe.com/v1/checkout/sessions');
  assert.equal(request.options.headers['Idempotency-Key'], `catmandog-order-${order.id}`);
  assert.equal(request.params.get('line_items[0][price_data][unit_amount]'), '4918');
  assert.equal(request.params.get('line_items[1][price_data][unit_amount]'), '399');
  assert.equal(request.params.get('line_items[1][price_data][product_data][name]'),
    'Envío a España');
  assert.equal(request.params.get('client_reference_id'), order.id);
  assert.equal(request.params.has('payment_method_types[0]'), false);
  assert.match(request.params.get('success_url'), /checkout\/confirmation\?session_id=\{CHECKOUT_SESSION_ID\}/);
}));

test('Stripe return links preserve storefront language for delivery and pickup', () => withStripeEnv(async () => {
  const order = { id: 'order-language', email: 'buyer@example.com',
    subtotal_cents: 329, discount_cents: 0, delivery_cents: 0, total_cents: 329,
    items: [{ name: 'Churu', variantLabel: '4 × 14 g', qty: 1, lineCents: 329 }] };
  for (const language of ['es', 'ru', 'uk']) {
    for (const deliveryMode of ['national', 'pickup']) {
      await createStripeCheckout({ ...order, delivery_mode: deliveryMode }, language, async (_, options) => {
        const params = new URLSearchParams(options.body);
        const path = language === 'es' ? '/' : `/${language}/`;
        const success = new URL(params.get('success_url'));
        const cancel = new URL(params.get('cancel_url'));
        assert.equal(success.pathname, path);
        assert.equal(cancel.pathname, path);
        assert.equal(success.searchParams.get('lang'), language);
        assert.equal(cancel.searchParams.get('lang'), language);
        assert.match(success.hash, deliveryMode === 'pickup' ? /^#\/pickup-confirmation\?/u : /^#\/checkout\/confirmation\?/u);
        assert.match(cancel.hash, deliveryMode === 'pickup' ? /^#\/pickup-cart\?/u : /^#\/checkout\/payment-error$/u);
        return { ok: true, async json() { return { id: 'cs_test_123',
          url: 'https://checkout.stripe.com/c/pay/cs_test_123', amount_total: 329, currency: 'eur' }; } };
      });
    }
  }
}));

test('Stripe rejects an unexpected payment amount', () => withStripeEnv(async () => {
  await assert.rejects(createStripeCheckout({ id: 'order', number: 'CMD-10001',
    email: 'buyer@example.com', subtotal_cents: 5317, discount_cents: 0,
    delivery_cents: 0, total_cents: 5317,
    items: [{ name: 'Корм', variantLabel: '2 кг', qty: 1, lineCents: 5317 }] }, 'es', async () => ({ ok: true,
    async json() { return { id: 'cs_test_123', url: 'https://checkout.stripe.com/c/pay/cs_test_123',
      amount_total: 1, currency: 'eur' }; } })), /корректную страницу/);
}));

test('restricted live key creates only live checkout sessions', () => withStripeEnv(async () => {
  process.env.STRIPE_SECRET_KEY = 'rk_live_example';
  assert.equal(stripeReady(), true);
  assert.equal(stripeMode(), 'live');
  const order = { id: '9d8eb25b-c75b-4ed6-bf6a-a34b94385141', email: 'buyer@example.com',
    subtotal_cents: 1500, discount_cents: 0, delivery_cents: 0, total_cents: 1500,
    items: [{ name: 'Корм', variantLabel: '400 г', qty: 1, lineCents: 1500 }] };
  const response = id => ({ ok: true, async json() { return { id,
    url: 'https://checkout.stripe.com/c/pay/session', amount_total: 1500, currency: 'eur' }; } });
  await assert.rejects(createStripeCheckout(order, 'es', async () => response('cs_test_123')),
    /корректную страницу/);
  const session = await createStripeCheckout(order, 'es', async () => response('cs_live_123'));
  assert.equal(session.id, 'cs_live_123');
}));

test('Stripe webhook accepts only signed fresh unmodified raw body', () => withStripeEnv(() => {
  const body = Buffer.from(JSON.stringify({ id: 'evt_123', type: 'checkout.session.completed' }));
  const timestamp = Math.floor(Date.now() / 1000);
  const digest = createHmac('sha256', process.env.STRIPE_WEBHOOK_SECRET)
    .update(`${timestamp}.`).update(body).digest('hex');
  assert.equal(verifyStripeEvent(body, `t=${timestamp},v1=${digest}`).id, 'evt_123');
  assert.throws(() => verifyStripeEvent(Buffer.from('{}'), `t=${timestamp},v1=${digest}`), /подпись/);
  assert.throws(() => verifyStripeEvent(body, `t=${timestamp - 1000},v1=${digest}`), /подпись/);
}));

test('a paid order is recorded only after a matching signed Stripe event', () => withStripeEnv(async () => {
  const orderId = '9d8eb25b-c75b-4ed6-bf6a-a34b94385141';
  const sessionId = 'cs_test_123';
  const payload = Buffer.from(JSON.stringify({ id: 'evt_paid_1', livemode: false,
    type: 'checkout.session.completed', data: { object: { id: sessionId,
      client_reference_id: orderId, metadata: { order_id: orderId }, currency: 'eur',
      amount_total: 5317, payment_status: 'paid', payment_intent: 'pi_test_123' } } }));
  const timestamp = Math.floor(Date.now() / 1000);
  const digest = createHmac('sha256', process.env.STRIPE_WEBHOOK_SECRET)
    .update(`${timestamp}.`).update(payload).digest('hex');
  const sql = [];
  const client = { async query(statement) {
    sql.push(statement);
    if (statement.includes('FROM orders WHERE id=')) return { rows: [{ id: orderId,
      total_cents: 5317, payment_status: 'pending', stock_state: 'reserved',
      promo_code: null, stripe_checkout_session_id: sessionId }] };
    if (statement.includes('INSERT INTO stripe_events')) return { rows: [{ id: 'evt_paid_1' }] };
    return { rows: [] };
  }, release() {} };
  const db = { async connect() { return client; } };
  const req = { method: 'POST', headers: { 'stripe-signature': `t=${timestamp},v1=${digest}` },
    async *[Symbol.asyncIterator]() { yield payload; } };
  let status, result;
  const res = { writeHead(code) { status = code; }, end(body) { result = JSON.parse(body); } };
  await handleApi(db, req, res, '/api/stripe/webhook');
  assert.equal(status, 200);
  assert.equal(result.received, true);
  assert.equal(sql.filter(statement => statement.includes("payment_status='paid'")).length, 1);
  assert.equal(sql.at(-1), 'COMMIT');
}));

test('English checkout returns to English and sends translated product labels to Stripe', () => withStripeEnv(async () => {
  const order = { id:'test', number:'CMD-test', email:'test@example.com', subtotal_cents:2036, discount_cents:0,
    delivery_cents:499, delivery_mode:'local', total_cents:2535,
    items:[{productId:'acana-first-feast', name:'Корм', variantLabel:'1,8 кг', qty:1, lineCents:2036}] };
  await createStripeCheckout(order,'en',async (_,options) => {
    const params = new URLSearchParams(options.body);
    assert.equal(params.get('locale'),'en');
    for (const field of ['success_url','cancel_url']) assert.equal(new URL(params.get(field)).pathname,'/en/');
    assert.match(params.get('line_items[0][price_data][product_data][name]'),/ACANA First Feast.*1\.8 kg/u);
    return {ok:true,async json(){return {id:'cs_test_en',url:'https://checkout.stripe.com/c/pay/cs_test_en',amount_total:2535,currency:'eur',expires_at:1780000000};}};
  });
}));
