import { shippingCouponApplies, couponBase } from './sku-offers.js';
import { LOCAL_FREE_DELIVERY_FROM_CENTS, LOCAL_DELIVERY_FEE_CENTS,
  isSupportedSpanishPostcode } from './shipping-policy.js?v=all-spain-20261128';

import { isCheckoutPhone } from './checkout-phone.js';

export const FREE_DELIVERY_FROM = LOCAL_FREE_DELIVERY_FROM_CENTS / 100;
export const DELIVERY_FEE = LOCAL_DELIVERY_FEE_CENTS / 100;

const cents = amount => Math.round(Number(amount) * 100);

export function checkoutTotals(items, promo = null, shippingCents = null, address = null) {
  const subtotalCents = items.reduce((sum, item) => sum + cents(item.price) * item.qty, 0);
  const percent = Math.max(0, Math.min(100, Number(promo?.percent) || 0));
  const eligible = couponBase(items);
  const discountCents = Math.round(eligible * percent / 100);
  const productsCents = subtotalCents - discountCents;
  const deliveryCents = shippingCents === null
    ? !items.length || productsCents >= cents(FREE_DELIVERY_FROM) || (eligible > 0 && shippingCouponApplies(items, promo)) ? 0 : cents(DELIVERY_FEE)
    : shippingCents;
  return {
    subtotal: subtotalCents / 100,
    discount: discountCents / 100,
    products: productsCents / 100,
    delivery: deliveryCents / 100,
    total: (productsCents + deliveryCents) / 100,
    freeDelivery: deliveryCents === 0
  };
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

function valenciaTime(date) {
  const parts = Object.fromEntries(dateTimeFormatter.formatToParts(date).map(part => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function deliveryTiming(now = new Date()) {
  const earliestMs = now.getTime() + 2 * 60 * 60 * 1000;
  const roundedHourMs = Math.ceil(earliestMs / 3600000) * 3600000;
  const today = valenciaTime(now).date;
  const earliest = valenciaTime(new Date(roundedHourMs));
  return { today, ...earliest, todayAvailable: earliest.date === today };
}

export function validateCheckout(values, now = new Date()) {
  const field = name => String(values[name] || '').trim();
  if (!field('name') || !field('email') || !field('phone')) return 'Укажите имя, email и телефон';
  if (!isCheckoutPhone(field('phone'))) return 'Введите номер телефона, например +34 600 000 000';
  if (!/^\d{5}$/.test(field('postcode'))) return 'Укажите почтовый индекс из пяти цифр';
  if (field('deliveryRegion') !== 'national' && !field('city'))
    return 'Укажите город доставки';
  if (field('deliveryRegion') !== 'national' && !/^46\d{3}$/.test(field('postcode')))
    return 'Для местной доставки укажите индекс провинции Валенсия';
  if (field('deliveryRegion') === 'national' && !field('city')) return 'Укажите город доставки';
  if (field('deliveryRegion') === 'national' && !isSupportedSpanishPostcode(field('postcode')))
    return 'Укажите корректный почтовый индекс Испании';
  if (!field('street') || !field('building')) return 'Укажите улицу и номер дома';
  if (field('deliveryRegion') === 'national') return null;
  if (['local','preorder'].includes(field('deliveryMode'))) return null;
  return 'Выберите способ доставки';
}
