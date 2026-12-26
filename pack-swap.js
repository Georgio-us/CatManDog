import { deliveryFacts, basketLink } from './basket-delivery.js';
import { checkoutTotals } from './checkout-model.js';
import { canBuy, storefrontPrice } from './variants.js?v=sale-price-policy-20261109';
import { shopAvailability } from './storefront-availability.js';
import { merchandiseGrams } from './mainland-rate.js';
import { translateFor } from './locale.js';

const mass = sku => /^\d+(?:[.,]\d+)?\s*(?:кг|г|kg|g)$/iu.test(sku.label)
  ? merchandiseGrams({variant_id:sku.id,label:sku.label,package_weight_kg:sku.packageWeightKg}) : 0;
const medical = /veterinar|veterinàri|prescription|renal|urinary|hypoallergenic|gastrointestinal|diabetic|ветеринар|лечебн|лікувальн/iu;
const priced = entries => entries.map(({item,sku,price}) => ({qty:item.qty,price,offerPercent:sku.offerPercent}));
const line = ({sku,item,price}) => [sku.id,item.qty,Math.round(price*100),sku.offerPercent || 0];

// A single explicit substitution, preserving the number of packs. Never change a recipe.
export function packPlans(entries,promo,readyIds,language,now) {
  const facts = list => deliveryFacts(list,promo,language,String,readyIds,now);
  const current = facts(entries);
  const check = new Map(), plans = [];
  const before = checkoutTotals(priced(entries),promo);
  const occupied = new Set(entries.map(e=>e.sku.id));
  for (const entry of entries) {
    const {item,sku,product,index} = entry;
    const original = mass(sku);
    if (!original || item.configuration || product.category !== 'Корм' ||
        medical.test([product.name,product.foodType,product.tag,sku.name].join(' '))) continue;
    const faster = current.states[index] === 'regular' &&
      current.states.every((state,i)=>i===index || state==='stock');
    if (!faster && current.rate.available && !current.query) continue;
    const candidates = (product.variants || []).filter(v => !occupied.has(v.id) &&
      mass(v) && mass(v)!==original && !medical.test(v.name) && canBuy(v) &&
      v.serverPriceConfirmed === true && v.serverAvailableForCart === true &&
      shopAvailability(product,v,language).pickup);
    for (const target of candidates) {
      if (item.qty>1 && !readyIds) check.set(target.id,item.qty);
      if (item.qty>1 && !readyIds?.has(target.id)) continue;
      const updated = {...item,variantId:target.id,variantLabel:target.label,size:target.label};
      const next = entries.map(e=>e===entry ? {...e,sku:target,item:updated,price:storefrontPrice(target)} : e);
      const after = facts(next);
      const mainland = !current.rate.available && after.rate.available;
      // Don't combine Valencia and mainland totals in one recommendation panel.
      if (current.rate.available ? !faster : !mainland) continue;
      const zone = mainland ? 'mainland' : 'local';
      const totals = checkoutTotals(priced(next),promo,mainland ? after.rate.deliveryCents : null);
      const verify = next.filter((e,i)=>!mainland || i===index).map(line);
      plans.push({index,updated,target,zone,verify,totals,before:mainland ? null : before.total,
        distance:Math.abs(original-mass(target)),late:after.late});
    }
  }
  plans.sort((a,b)=>a.distance-b.distance || a.totals.total-b.totals.total);
  return {plans:plans.slice(0,3),check:[...check].slice(0,50)};
}

export function packPanel(entries,promo,readyIds,language,now,escape,money,undo) {
  const t = (ru, uk, es, en)=>({ru,uk,en: en, es})[language];
  if (undo) return `<div class="pack-done" data-no-translate role="status">${t('Фасовка заменена','Фасовку змінено','Formato cambiado', "Format changed")}<button type="button" data-pack-undo>${t('Отменить','Скасувати','Deshacer', "Undo")}</button></div>`;
  const {plans,check} = packPlans(entries,promo,readyIds,language,now);
  if (!plans.length) return check.length ? `<div data-pack-check="${check.length ? escape(JSON.stringify(check)) : ''}"></div>` : '';
  const mainland = plans[0].zone==='mainland';
  const heading = mainland ? t('Как уложиться в 32 кг','Як вкластися у 32 кг','Cómo no superar los 32 kg', "How not to exceed 32 kg")
    : plans[0].late ? t('Получить весь заказ завтра в Валенсии?','Отримати все замовлення завтра у Валенсії?','¿Quieres recibir todo mañana en València?', "Do you want to receive everything tomorrow in Valencia?")
    : t('Получить весь заказ сегодня в Валенсии?','Отримати все замовлення сьогодні у Валенсії?','¿Quieres recibir todo hoy en València?', "Do you want to receive everything today in Valencia?");
  const description = mainland
    ? t('Выберите меньшую фасовку того же корма. В итог включена доставка по Испании.',
        'Виберіть меншу фасовку того самого корму. У суму включено доставку Іспанією.',
        'Elige un formato más pequeño del mismo alimento. El total incluye el envío nacional.', "Choose a smaller format of the same food. Total includes national shipping.")
    : t('Выберите другую фасовку того же корма со склада','Виберіть іншу фасовку того самого корму зі складу','Elige otro formato del mismo alimento en stock', "Choose another format of the same food in stock") +
      (plans[0].late ? '' : t(' и оформите заказ до 17:00',' та оформіть замовлення до 17:00',' y haz tu pedido antes de las 17:00', " and order by 17: 00"));
  const label = v=>escape(translateFor(v.label,language,true));
  const rows = plans.map(({index,updated,target,totals,before},i)=>{
    const {sku,product,item} = entries[index];
    const units = item.qty>1 ? item.qty+' × ' : '';
    const ship = totals.delivery ? money(totals.delivery) : t('бесплатно','безплатно','gratis', "free");
    return `<div class="pack-choice">
      <div><a href="${escape(basketLink(product,target,language))}">${escape(translateFor(product.name,language,true))}</a>
      <div class="pack-price">${units}${label(sku)} → ${units}${label(target)} · ${money(Math.round(target.price*100)*updated.qty/100)}</div>
      <div>${t('Доставка','Доставка','Envío', "Delivery")} ${ship} · ${t('Весь заказ','Усе замовлення','Total del pedido', "Total order")} ${before==null?'':money(before)+' → '}<b>${money(totals.total)}</b></div></div>
      <button type="button" data-pack-swap="${i}" data-pack-id="${escape(target.id)}" aria-label="${t('Заменить на','Замінити на','Cambiar a', "Switch to")} ${units}${label(target)}">${t('Заменить','Замінити','Cambiar', "Change")}</button></div>`;
  }).join('');
  return `<section class="pack-panel" data-no-translate data-pack-check="${check.length ? escape(JSON.stringify(check)) : ''}">
    <h3>${heading}</h3><div>${description}</div>
    ${rows}<button type="button" data-pack-dismiss>${t('Оставить как есть','Залишити як є','Mantener mi selección', "Keep my selection")}</button>
    <div role="status" data-pack-message></div></section>`;
}
