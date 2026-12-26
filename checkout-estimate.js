import { deliveryFacts } from './basket-delivery.js';
import { checkoutTotals } from './checkout-model.js';
import { weightMessage } from './mainland-limit.js';
import { isMainlandPostcode, isSupportedSpanishPostcode, isOutsideSpanishIvaTerritory } from './shipping-policy.js';

export function checkoutEstimate(items, promo, values, { ready, language, escape, localArea, now }) {
  const t = (ru, uk, es, en) => ({ru, uk, en: en, es})[language];
  const entries = items.map((item,index) => ({
    item, product:{id:item.productId,name:item.name},
    sku:{...item,id:item.variantId || item.productId || String(index),label:item.variant,...item.deliverySku}
  }));
  const facts = deliveryFacts(entries,promo,language,escape,ready,now);
  const national = values.deliveryRegion === 'national';
  const code = String(values.postcode || '').trim();
  const outside = national && isSupportedSpanishPostcode(code) && !isMainlandPostcode(code);
  const customs = outside && isOutsideSpanishIvaTerritory(code);
  const base = checkoutTotals(items,promo);
  const cents = national ? facts.rate.deliveryCents : Math.round(base.delivery*100);
  const label = !national ? localArea : outside
    ? t('Острова, Сеута и Мелилья','Острови, Сеута й Мелілья','Islas, Ceuta y Melilla', "Islands, Ceuta and Melilla")
    : t('Материковая Испания','Материкова Іспанія','España peninsular', "Mainland Spain");
  const timing = !national ? facts.local : customs && !facts.special
    ? t('4–10 рабочих дней','4–10 робочих днів','4–10 días laborables', "4–10 working days") : facts.national;
  const limit = facts.rate.available ? '' : weightMessage(facts.rate,language).message;
  return {...facts,label,cents,timing,limit,customs,national,outside};
}
