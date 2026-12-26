import { partnerCatFountains } from './cat-fountain-storefront.js';

export function productDeliveryKind(product, variant = product) {
  const id = String(product?.id || product?.productId || '');
  const brand = String(product?.brand || '');
  if (id.startsWith('cats-atelier-') || brand === 'Cat’s Atelier') return 'atelier';
  if (partnerCatFountains.has(id) && variant?.pickupAvailable === false) return 'supplier';
  if (id.startsWith('heybopet-') || /^(?:heybo pet|heybopet)$/i.test(brand)) {
    const sourcing = variant?.serverSourcingAvailability || variant?.serverAvailabilityStatus;
    const ownStock = id === 'heybopet-hb-pwfs-s30s' ? variant?.pickupAvailable : undefined;
    const onHand = ownStock ?? (sourcing ? sourcing === 'on_hand' : variant?.fulfillment === 'stock');
    return onHand ? 'standard' : 'heybo';
  }
  return 'standard';
}

export function cartDeliveryKind(items = []) {
  const kinds = new Set(items.map(item => productDeliveryKind(item, item)));
  kinds.delete('standard');
  return kinds.size > 1 ? 'mixed' : kinds.values().next().value || 'standard';
}

const copy = {
  ru: {
    standard: 'Валенсия · со склада до 17:00 доставим сегодня, с 17:00 завтра. При обычной закупке 2-3 рабочих дня · Материк · 2-5 рабочих дней',
    local: 'Валенсия · со склада до 17:00 доставим сегодня, с 17:00 завтра. При обычной закупке 2-3 рабочих дня',
    national: 'Материк · 2-5 рабочих дней · острова, Сеута и Мелилья 2-10 рабочих дней',
    atelier: 'Под заказ · Срок согласуем',
    heybo: 'Под заказ · Срок уточним',
    supplier: 'Под заказ · Срок уточним',
    mixed: 'Срок доставки всего заказа уточним'
  },
  en: {
    standard: 'Valencia · In stock, delivery today for orders before 17:00 and tomorrow from 17:00. Restocking takes 2–3 working days. Mainland Spain · 2–5 working days',
    local: 'Valencia · In stock, delivery today for orders before 17:00 and tomorrow from 17:00. Restocking takes 2–3 working days.',
    national: 'Mainland Spain and Balearic Islands · 2–5 working days. Canary Islands, Ceuta and Melilla · 4–10 working days',
    atelier: 'Special order · Timing to be confirmed',
    heybo: 'Special order · Timing to be confirmed',
    supplier: 'Special order · Timing to be confirmed',
    mixed: 'We’ll confirm when the complete order can be delivered'
  },
  es: {
    standard: 'València · en stock, entrega hoy si pides antes de las 17:00 o mañana a partir de las 17:00. Con reposición, 2-3 días laborables · Península · 2-5 días laborables',
    local: 'València · en stock, entrega hoy si pides antes de las 17:00 o mañana a partir de las 17:00. Con reposición, 2-3 días laborables',
    national: 'Península · 2-5 días laborables · islas, Ceuta y Melilla 2-10 días laborables',
    atelier: 'Por encargo · Plazo por confirmar',
    heybo: 'Por encargo · Plazo por confirmar',
    supplier: 'Por encargo · Plazo por confirmar',
    mixed: 'Confirmaremos el plazo de entrega del pedido completo'
  },
  uk: {
    standard: 'Валенсія · зі складу до 17:00 доставимо сьогодні, з 17:00 завтра. За звичайної закупівлі 2-3 робочі дні · Материк · 2-5 робочих днів',
    local: 'Валенсія · зі складу до 17:00 доставимо сьогодні, з 17:00 завтра. За звичайної закупівлі 2-3 робочі дні',
    national: 'Материк · 2-5 робочих днів · острови, Сеута й Мелілья 2-10 робочих днів',
    atelier: 'Під замовлення · Строк узгодимо',
    heybo: 'Під замовлення · Строк уточнимо',
    supplier: 'Під замовлення · Строк уточнимо',
    mixed: 'Строк доставки всього замовлення уточнимо'
  }
};

export function deliveryTiming(kind, language = 'ru', region = 'all') {
  const messages = copy[language] || copy.ru;
  return kind === 'standard' && region !== 'all'
    ? messages[region] || messages.standard
    : messages[kind] || copy.ru.standard;
}

export function importChargesNotice(language = 'ru') {
  return ({
    ru: 'Для Канарских островов, Сеуты и Мелильи при вручении возможны местные налоги и таможенные сборы. Их оплачивает получатель отдельно',
    en: "For the Canary Islands, the local taxes and customs charges may be applied to delivery.",
    es: 'Para Canarias, Ceuta y Melilla pueden aplicarse impuestos locales y gastos de aduana a la entrega. Los paga el destinatario por separado',
    uk: 'Для Канарських островів, Сеути й Мелільї під час вручення можливі місцеві податки та митні збори. Їх окремо сплачує одержувач'
  })[language] || 'Для Канарских островов, Сеуты и Мелильи при вручении возможны местные налоги и таможенные сборы. Их оплачивает получатель отдельно';
}

export function deliveryLinkLabel(language) {
  return { ru: 'Условия доставки и возврата', uk: 'Умови доставки та повернення',
    en: "Delivery and returns",
    es: 'Envíos y devoluciones' }[language] || 'Envíos y devoluciones';
}
