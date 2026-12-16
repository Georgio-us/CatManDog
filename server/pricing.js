import { offerPrice, couponBase, allocateCoupon } from '../sku-offers.js';
import { heyboConfirmationFamilies, heyboPublished } from '../heybopet-merchandising.js';
import { deliveryTiming, availableDeliverySlots } from '../checkout-model.js';
import { LOCAL_DELIVERY_FEE_CENTS, LOCAL_FREE_DELIVERY_FROM_CENTS, isFreeLocalDeliveryAddress,
  isSupportedSpanishPostcode } from '../shipping-policy.js';
import { salePriceDecision } from './sale-price-policy.js';
import { atelierSelection } from '../atelier-configuration.js';
import { giftBoxSelection } from '../gift-box-configuration.js';

export const DELIVERY_FEE_CENTS = LOCAL_DELIVERY_FEE_CENTS;
export const FREE_DELIVERY_FROM_CENTS = LOCAL_FREE_DELIVERY_FROM_CENTS;
const invalidQuote = message => Object.assign(new Error(message), { status: 400 });

export function validateAddress(address, deliveryMode = 'slot') {
  if (!address || typeof address !== 'object') return 'Укажите адрес доставки';
  if (deliveryMode === 'national') {
    if (!String(address.city || '').trim()) return 'Укажите город доставки';
    if (!/^\d{5}$/.test(String(address.postcode || ''))) return 'Укажите почтовый индекс Испании';
    if (!isSupportedSpanishPostcode(address.postcode))
      return 'Укажите корректный почтовый индекс Испании';
  } else {
    if (!String(address.city || '').trim()) return 'Укажите город доставки';
    if (!/^46\d{3}$/.test(String(address.postcode || '')))
      return 'Для местной доставки укажите индекс провинции Валенсия';
  }
  if (!String(address.street || '').trim() || !String(address.building || '').trim()) return 'Укажите улицу и номер дома';
  return null;
}

export function validateDelivery(delivery, now = new Date(), allowSameDay = false) {
  if (!delivery || typeof delivery !== 'object') return 'Укажите время доставки';
  if (delivery.mode === 'national') return null;
  if (delivery.mode === 'preorder') return null;
  if (delivery.mode === 'slot') return availableDeliverySlots(now).some(option =>
    option.date === delivery.date && option.window === delivery.window)
    ? null : 'Выберите доступный интервал доставки';
  const earliest = deliveryTiming(now);
  if (delivery.mode === 'soon') return 'Для доставки сегодня отправьте срочный запрос';
  if (delivery.mode !== 'scheduled') return 'Выберите способ доставки';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(delivery.date || '')) ||
      !/^\d{2}:\d{2}$/.test(String(delivery.time || ''))) return 'Укажите дату и время';
  const [year, month, day] = delivery.date.split('-').map(Number);
  const [hour, minute] = delivery.time.split(':').map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() + 1 !== month ||
      check.getUTCDate() !== day || hour > 23 || minute > 59) return 'Некорректные дата или время';
  if (!allowSameDay && delivery.date <= earliest.today)
    return 'Для обычной доставки выберите день не раньше завтрашнего';
  if (`${delivery.date}T${delivery.time}` < `${earliest.date}T${earliest.time}`) return 'Выберите время позже доступного ориентира';
  return null;
}

export function priceQuote(lines, variants, promo = null, shippingCents = null, address = null) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 50) throw invalidQuote('Корзина пуста или слишком велика');
  const byId = new Map(variants.map(variant => [variant.variant_id, variant]));
  const seen = new Set();
  const items = lines.map(line => {
    const id = String(line?.variantId || '');
    const variant = byId.get(id);
    if (!variant || variant.product_id !== line.productId) throw invalidQuote('Вариант товара не найден');
    let selection;
    try { selection = giftBoxSelection(variant.product_id, line.configuration ?? null) ||
      atelierSelection(variant.product_id, line.configuration ?? null); }
    catch (error) { throw invalidQuote(error.message); }
    const key = `${id}:${selection ? JSON.stringify(selection.options) : ''}`;
    if (seen.has(key)) throw invalidQuote('Повторяющийся вариант в корзине');
    seen.add(key);
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 99) throw invalidQuote('Некорректное количество');
    const decision = typeof variant.price_accepted === 'boolean'
      ? { priceCents: variant.sale_price_cents, accepted: variant.price_accepted }
      : salePriceDecision(variant);
    const price = offerPrice(decision.priceCents, variant.offer_percent);
    if (!Number.isInteger(price) || price <= 0) throw invalidQuote('Цена товара уточняется');
    const saleStatus = variant.sale_status;
    const sourceMode = saleStatus === 'preorder' ? 'source_on_demand' :
      saleStatus === 'available' ?
        (variant.availability === 'on_hand' &&
          variant.stock_quantity - (variant.reserved_quantity ?? 0) -
            (variant.committed_quantity ?? 0) >= line.qty
          ? 'on_hand' : 'open_order') : variant.availability;
    return { productId: variant.product_id, variantId: id, name: variant.name, saleStatus,
      variantLabel: selection ? `${variant.label} · ${selection.label}` : variant.label,
      ...(selection ? { configuration: selection.options } : {}), qty: line.qty, unitPriceCents: price,
      lineCents: price * line.qty, sourceMode,
      ...(price !== decision.priceCents ? { offerPercent: variant.offer_percent, regularPriceCents: decision.priceCents } : {}),
      orderable: heyboPublished(variant) && !heyboConfirmationFamilies.has(variant.product_id) && (saleStatus
        ? decision.accepted && saleStatus !== 'unavailable' :
        decision.accepted && variant.source_orderable !== false &&
        variant.sourcing_availability !== 'unavailable' && variant.supplier_matched !== false &&
        variant.availability !== 'unavailable' &&
        (variant.availability !== 'on_hand' ||
          variant.stock_quantity - (variant.reserved_quantity ?? 0) -
            (variant.committed_quantity ?? 0) >= line.qty)) };
  });
  const subtotalCents = items.reduce((sum, item) => sum + item.lineCents, 0);
  const percent = promo?.percent_off ?? 0;
  const eligible = couponBase(items);
  const discountCents = Math.round(eligible * percent / 100);
  if (items.some(item => item.offerPercent)) allocateCoupon(items, discountCents, eligible);
  const productsCents = subtotalCents - discountCents;
  const deliveryCents = shippingCents === null
    ? productsCents >= FREE_DELIVERY_FROM_CENTS || (eligible > 0 && promo?.free_delivery) ||
      isFreeLocalDeliveryAddress(address) ? 0 : DELIVERY_FEE_CENTS
    : shippingCents;
  return { items, subtotalCents, discountCents, deliveryCents,
    totalCents: productsCents + deliveryCents,
    orderable: items.every(item => item.orderable),
    addressVerification: 'manual_required',
    deliverySlot: 'requested_not_reserved',
    promoCode: eligible > 0 ? promo?.code || null : null };
}
