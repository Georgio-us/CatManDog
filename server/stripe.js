import { englishItem } from './customer-item.js';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { isStaging } from './environment.js';
import { storefrontLanguages, storefrontNavigationHref } from '../storefront-language-routes.js';

const secretKey = () => process.env.STRIPE_SECRET_KEY || '';
const webhookSecret = () => process.env.STRIPE_WEBHOOK_SECRET || '';

export function stripeReady() {
  if (!/^(sk|rk)_(test|live)_/.test(secretKey()) || !/^whsec_/.test(webhookSecret())) return false;
  if (isStaging()) {
    try {
      const base = new URL(process.env.PUBLIC_BASE_URL);
      return /^(sk|rk)_test_/.test(secretKey()) && base.protocol === 'https:' &&
        !['catmandog.es', 'www.catmandog.es'].includes(base.hostname);
    } catch { return false; }
  }
  return /^https:\/\/catmandog\.es\/?$/.test(process.env.PUBLIC_BASE_URL || '');
}

export function stripeMode() {
  return /^(sk|rk)_live_/.test(secretKey()) ? 'live' : 'test';
}

export function verifyStripeEvent(raw, signature, now = Date.now()) {
  if (!/^whsec_/.test(webhookSecret())) throw Object.assign(new Error('Webhook не настроен'), { status: 503 });
  if (!Buffer.isBuffer(raw) || raw.length > 1024 * 1024) throw Object.assign(new Error('Некорректный webhook'), { status: 400 });
  const parts = String(signature || '').split(',').map(part => part.trim().split('='));
  const timestamp = Number(parts.find(([key]) => key === 't')?.[1]);
  const signatures = parts.filter(([key, value]) => key === 'v1' && /^[a-f0-9]{64}$/i.test(value || ''));
  if (!Number.isSafeInteger(timestamp) || Math.abs(now / 1000 - timestamp) > 300 || !signatures.length)
    throw Object.assign(new Error('Неверная подпись Stripe'), { status: 400 });
  const expected = createHmac('sha256', webhookSecret()).update(`${timestamp}.`).update(raw).digest();
  if (!signatures.some(([, value]) => timingSafeEqual(expected, Buffer.from(value, 'hex'))))
    throw Object.assign(new Error('Неверная подпись Stripe'), { status: 400 });
  try { return JSON.parse(raw.toString('utf8')); }
  catch { throw Object.assign(new Error('Некорректный webhook'), { status: 400 }); }
}

export async function createStripeCheckout(order, language = 'es', fetcher = fetch) {
  if (!stripeReady()) throw Object.assign(new Error('Оплата ещё не настроена'), { status: 503 });
  if (!Array.isArray(order.items) || !order.items.length || order.total_cents < 50)
    throw Object.assign(new Error('Сумма заказа слишком мала для оплаты картой'), { status: 400 });
  const base = new URL(process.env.PUBLIC_BASE_URL);
  const returnLanguage = storefrontLanguages.includes(language) ? language : 'es';
  base.pathname = storefrontNavigationHref(base.pathname, returnLanguage);
  base.searchParams.set('lang', returnLanguage);
  const success = new URL(base);
  success.hash = order.delivery_mode === 'pickup'
    ? '/pickup-confirmation?session_id={CHECKOUT_SESSION_ID}'
    : '/checkout/confirmation?session_id={CHECKOUT_SESSION_ID}';
  const cancel = new URL(base);
  cancel.hash = order.delivery_mode === 'pickup' ? '/pickup-cart?payment=cancelled' : '/checkout/payment-error';
  const params = new URLSearchParams({
    mode: 'payment',
    locale: language === 'en' ? 'en' : language === 'ru' ? 'ru' : 'es',
    client_reference_id: order.id,
    customer_email: order.email,
    success_url: success.href,
    cancel_url: cancel.href,
    'metadata[order_id]': order.id,
    'payment_intent_data[metadata][order_id]': order.id,
    expires_at: String(Math.floor(Date.now() / 1000) + 3600)
  });
  let remainingDiscount = order.discount_cents;
  let charged = 0;
  let index = 0;
  order.items.forEach((item, position) => {
    const portion = item.couponCents ?? (position === order.items.length - 1 ? remainingDiscount
      : Math.floor(order.discount_cents * item.lineCents / order.subtotal_cents));
    remainingDiscount -= portion;
    const amount = item.lineCents - portion;
    if (amount <= 0) return;
    params.set(`line_items[${index}][price_data][currency]`, 'eur');
    params.set(`line_items[${index}][price_data][unit_amount]`, String(amount));
    const display = language === 'en' ? englishItem(item.productId, item.name, item.variantLabel)
      : { name: item.name, variant: item.variantLabel };
    params.set(`line_items[${index}][price_data][product_data][name]`,
      `${display.name} - ${display.variant} × ${item.qty}`.slice(0, 500));
    params.set(`line_items[${index}][quantity]`, '1');
    charged += amount;
    index += 1;
  });
  if (order.delivery_cents > 0) {
    params.set(`line_items[${index}][price_data][currency]`, 'eur');
    params.set(`line_items[${index}][price_data][unit_amount]`, String(order.delivery_cents));
    params.set(`line_items[${index}][price_data][product_data][name]`,
      order.delivery_mode === 'national'
        ? language === 'en' ? 'Delivery within Spain' : language === 'ru' ? 'Доставка по Испании' : 'Envío a España'
        : language === 'en' ? 'Delivery in Valencia' : language === 'ru' ? 'Доставка по Валенсии' : 'Entrega en València');
    params.set(`line_items[${index}][quantity]`, '1');
    charged += order.delivery_cents;
  }
  if (charged !== order.total_cents) throw new Error('Сумма позиций Stripe не совпадает с заказом');
  const response = await fetcher('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${secretKey()}`, 'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': `catmandog-order-${order.id}` },
    body: params,
    signal: AbortSignal.timeout(15000)
  });
  const session = await response.json().catch(() => ({}));
  if (!response.ok || !session.id?.startsWith(`cs_${stripeMode()}_`) ||
      !/^https:\/\/checkout\.stripe\.com\//.test(session.url || '') ||
      session.amount_total !== order.total_cents || session.currency !== 'eur')
    throw Object.assign(new Error('Stripe не создал корректную страницу оплаты'), { status: 502 });
  return session;
}
