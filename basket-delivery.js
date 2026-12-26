import { shippingCouponApplies } from './sku-offers.js';
import { estimatedNote, weightMessage } from './mainland-limit.js';
import { afterLocalCutoff } from './delivery-display.js';
import { deliveryTiming, deliveryLinkLabel } from './delivery-timing.js';
import { mainlandRate } from './mainland-rate.js';
import { shopAvailability } from './storefront-availability.js';
import { variantHref } from './variant-url.js';
import { storefrontHref } from './storefront-language-routes.js';
import { productHref } from './seo-products.js?v=yagu-toys-20261116';
import { translateFor } from './locale.js';

export function basketLink(product, sku, language) {
  const path = productHref(product?.id || '');
  return storefrontHref(sku?.id ? variantHref(path, sku.id) : path, language);
}

export function deliveryFacts(entries, promo, language, escape, readyIds, now = new Date()) {
  const t = (ru, uk, es, en) => ({ru, uk, en: en, es})[language];
  const late = afterLocalCutoff(now);
  const lines = entries.map(({sku,product,item}) => ({variantId:sku.id, productId:product.id, qty:Number(item.qty)}));
  const rows = entries.map(({sku,product}) => ({variant_id:sku.id, product_id:product.id,
    label:sku.label, declared_weight:sku.declaredWeight, package_weight_kg:sku.packageWeightKg}));
  const rate = mainlandRate(lines, rows, shippingCouponApplies(entries, promo));
  const counts = new Map();
  for (const {variantId,qty} of lines) counts.set(variantId,(counts.get(variantId)||0)+qty);
  const check = new Map();
  const states = entries.map(({sku,product}) => {
    const info = shopAvailability(product,sku,language);
    if (info.status !== 'available') return info.timing;
    if (!(sku.pickupAvailable ?? (sku.serverAvailabilityStatus === 'on_hand'))) return 'regular';
    if (counts.get(sku.id) === 1) return 'stock';
    check.set(sku.id,counts.get(sku.id));
    return readyIds == null ? 'unknown' : readyIds.has(sku.id) ? 'stock' : 'regular';
  });
  const special = states.find(s => !['stock','regular','unknown'].includes(s));
  const slow = special || (states.includes('unknown') ? 'unknown' : states.includes('regular') ? 'regular' : 'stock');
  const stocked = t('На складе','На складі','En stock', "In stock");
  const local = slow === 'stock' ? late ? t('Завтра','Завтра','Mañana', "Tomorrow") : t('Сегодня при заказе до 17:00','Сьогодні за умови замовлення до 17:00','Hoy si pides antes de las 17:00', "Today for orders before 17:00")
    : slow === 'regular' ? t('2–3 рабочих дня','2–3 робочі дні','2–3 días laborables', "2–3 working days")
    : slow === 'unknown' ? t('Уточним срок для всего количества','Уточнимо строк для всієї кількості','Confirmaremos el plazo para todas las unidades', "We’ll confirm delivery for the full quantity")
    : deliveryTiming(special,language);
  const national = special ? local : t('2–5 рабочих дней','2–5 робочих днів','2–5 días laborables', "2–5 working days");
  const cause = entries[states.indexOf(slow)];
  const mixed = new Set(states).size > 1;
  const note = mixed && slow !== 'unknown' ? `<div class="basket-note">${t('Отправим всё вместе. Срок зависит от товара','Відправимо все разом. Строк залежить від товару','Enviaremos todo junto. El plazo depende de', "We'll send everything together.")} <strong>${escape(cause.product.localized?.[language]?.name || translateFor(cause.product.name,language,true))} · ${escape(translateFor(cause.sku.label,language,true))}</strong></div>` : '';
  const query = readyIds == null && check.size ? escape(JSON.stringify([...check])) : '';
  return {local,national,note,query,late,rate,states,counts,stocked,special};
}

export function basketDelivery(entries, combined, promo, language, escape, money, readyIds, now) {
  const t = (ru, uk, es, en) => ({ru, uk, en: en, es})[language];
  const {local,national,note,query,late,rate,states,stocked,special} =
    deliveryFacts(entries,promo,language,escape,readyIds,now);
  const zone = (title, timing, fee) => `<div class="basket-zone"><strong>${title}</strong><b>${fee == null ? '' : fee ? money(fee) : t('Бесплатно','Безплатно','Gratis', "Free")}</b><small>${timing}</small></div>`;
  const limit = rate.available ? null : weightMessage(rate,language);
  const nationalTiming = special ? national : t('Материк и Балеары · 2–5 рабочих дней<br>Канары, Сеута и Мелилья · 4–10 рабочих дней',
    'Материк і Балеари · 2–5 робочих днів<br>Канари, Сеута й Мелілья · 4–10 робочих днів',
    'Península y Baleares · 2–5 días laborables<br>Canarias, Ceuta y Melilla · 4–10 días laborables', 'Mainland Spain and Balearic Islands · 2–5 working days<br>Canary Islands, Ceuta and Melilla · 4–10 working days');
  const html = `<section class="basket-delivery" data-no-translate data-cutoff="${late}" data-check="${query}" aria-live="polite">
    ${note}${zone(t('Валенсия','Валенсія','València', "Valencia"),local,combined.delivery)}
    ${zone(t('Доставка по Испании','Доставка по Іспанії','Envío a toda España', "Shipping to all of Spain"),rate.available ? [nationalTiming,estimatedNote(rate,language)].filter(Boolean).join('<br>') : [limit.message,limit.note].filter(Boolean).join(' '),rate.available ? rate.deliveryCents/100 : null)}
    <a href="#/info/delivery">${deliveryLinkLabel(language)}</a></section>`;
  function row(entry) {
    const kind = states[entry.index];
    if (kind === 'stock') return '<small data-no-translate>'+stocked+'</small>';
    if (kind === 'unknown') return '';
    const label = kind === 'regular' ? '' : '<small data-no-translate>'+shopAvailability(entry.product,entry.sku,language).label+'</small>';
    return label;
  }
  return {html,row};
}
