import { afterLocalCutoff } from './delivery-display.js';
import { deliveryTiming } from './delivery-timing.js';
import { mainlandRate } from './mainland-rate.js';
import { shopAvailability } from './storefront-availability.js';
import { variantHref } from './variant-url.js';
import { storefrontHref } from './storefront-language-routes.js';
import { productHref } from './seo-products.js?v=yagu-toys-20261116';
import { canBuy } from './variants.js?v=sale-price-policy-20261109';
import { translateFor } from './locale.js';

export function basketLink(product, sku, language) {
  const path = productHref(product?.id || '');
  return storefrontHref(sku?.id ? variantHref(path, sku.id) : path, language);
}

export function deliveryFacts(entries, promo, language, escape, readyIds, now = new Date()) {
  const t = (ru, uk, es) => ({ru, uk, es})[language];
  const late = afterLocalCutoff(now);
  const lines = entries.map(({sku,product,item}) => ({variantId:sku.id, productId:product.id, qty:Number(item.qty)}));
  const rows = entries.map(({sku,product}) => ({variant_id:sku.id, product_id:product.id,
    label:sku.label, declared_weight:sku.declaredWeight, package_weight_kg:sku.packageWeightKg}));
  const rate = mainlandRate(lines, rows, promo?.freeShipping && entries.some(e => !e.sku.offerPercent));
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
  const stocked = t('На складе','На складі','En stock');
  const local = slow === 'stock' ? late ? t('Завтра','Завтра','Mañana') : t('Сегодня при заказе до 17:00','Сьогодні за умови замовлення до 17:00','Hoy si pides antes de las 17:00')
    : slow === 'regular' ? t('2–3 рабочих дня','2–3 робочі дні','2–3 días laborables')
    : slow === 'unknown' ? t('Уточним срок для всего количества','Уточнимо строк для всієї кількості','Confirmaremos el plazo para todas las unidades')
    : deliveryTiming(special,language);
  const national = special ? local : t('2–5 рабочих дней','2–5 робочих днів','2–5 días laborables');
  const cause = entries[states.indexOf(slow)];
  const mixed = new Set(states).size > 1;
  const note = mixed && slow !== 'unknown' ? `<div class="basket-note">${t('Отправим всё вместе. Срок зависит от товара','Відправимо все разом. Строк залежить від товару','Enviaremos todo junto. El plazo depende de')} <strong>${escape(cause.product.localized?.[language]?.name || translateFor(cause.product.name,language,true))} · ${escape(translateFor(cause.sku.label,language,true))}</strong></div>` : '';
  const query = readyIds == null && check.size ? escape(JSON.stringify([...check])) : '';
  return {local,national,note,query,late,rate,states,counts,stocked,special};
}

export function basketDelivery(entries, combined, promo, language, escape, money, readyIds, now) {
  const t = (ru, uk, es) => ({ru, uk, es})[language];
  const {local,national,note,query,late,rate,states,counts,stocked} =
    deliveryFacts(entries,promo,language,escape,readyIds,now);
  const zone = (title, timing, fee) => `<div class="basket-zone"><strong>${title}</strong><b>${fee == null ? '' : fee ? money(fee) : t('Бесплатно','Безплатно','Gratis')}</b><small>${timing}</small></div>`;
  const html = `<section class="basket-delivery" data-no-translate data-cutoff="${late}" data-check="${query}" aria-live="polite">
    ${note}${zone(t('Валенсия','Валенсія','València'),local,combined.delivery)}
    ${zone(t('Материковая Испания','Материкова Іспанія','España peninsular'),rate.available ? national : t('До 32 кг. Уменьшите вес заказа','До 32 кг. Зменште вагу замовлення','Máximo 32 kg. Reduce el peso del pedido'),rate.available ? rate.deliveryCents/100 : null)}
    <a href="#/info/delivery">${t('Острова, Сеута и Мелилья','Острови, Сеута й Мелілья','Islas, Ceuta y Melilla')}</a></section>`;
  function row(entry) {
    const kind = states[entry.index];
    if (kind === 'stock') return '<small data-no-translate>'+stocked+'</small>';
    if (kind === 'unknown') return '';
    const label = kind === 'regular' ? '' : '<small data-no-translate>'+shopAvailability(entry.product,entry.sku,language).label+'</small>';
    if (entry.item.qty !== 1 || entry.item.configuration) return label;
    const options = (entry.product.variants || []).filter(v => v.id !== entry.sku.id && canBuy(v) &&
      shopAvailability(entry.product,v,language).pickup && !counts.has(v.id));
    return label + options.slice(0,3).map(v => `<a class="basket-alt" data-no-translate href="${escape(basketLink(entry.product,v,language))}">${stocked} · ${escape(translateFor(v.label,language,true))}</a>`).join('');
  }
  return {html,row};
}
