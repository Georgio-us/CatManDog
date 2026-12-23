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
    standard: 'Валенсия · 1-2 рабочих дня со склада, 2-3 при обычной закупке · Материк · 2-5 рабочих дней',
    local: 'Валенсия · 1-2 рабочих дня со склада, 2-3 при обычной закупке',
    national: 'Материк · 2-5 рабочих дней · острова, Сеута и Мелилья 2-10 рабочих дней',
    atelier: 'Под заказ · Срок согласуем',
    heybo: 'Под заказ · Срок уточним',
    supplier: 'Под заказ · Срок уточним',
    mixed: 'Срок доставки всего заказа уточним'
  },
  es: {
    standard: 'València · 1-2 días laborables en stock, 2-3 con reposición · Península · 2-5 días laborables',
    local: 'València · 1-2 días laborables en stock, 2-3 con reposición',
    national: 'Península · 2-5 días laborables · islas, Ceuta y Melilla 2-10 días laborables',
    atelier: 'Por encargo · Plazo por confirmar',
    heybo: 'Por encargo · Plazo por confirmar',
    supplier: 'Por encargo · Plazo por confirmar',
    mixed: 'Confirmaremos el plazo de entrega del pedido completo'
  },
  uk: {
    standard: 'Валенсія · 1-2 робочі дні зі складу, 2-3 за звичайної закупівлі · Материк · 2-5 робочих днів',
    local: 'Валенсія · 1-2 робочі дні зі складу, 2-3 за звичайної закупівлі',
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
    ru: 'Для Канарских островов, Сеуты и Мелильи при вручении возможны местные налоги и таможенные сборы. Их оплачивает получатель отдельно; бесплатная доставка от 99 € покрывает только перевозку',
    es: 'Para Canarias, Ceuta y Melilla pueden aplicarse impuestos locales y gastos de aduana a la entrega. Los paga el destinatario por separado; el envío gratuito a partir de 99 € solo cubre el transporte',
    uk: 'Для Канарських островів, Сеути й Мелільї під час вручення можливі місцеві податки та митні збори. Їх окремо сплачує одержувач; безплатна доставка від 99 € покриває лише перевезення'
  })[language] || 'Для Канарских островов, Сеуты и Мелильи при вручении возможны местные налоги и таможенные сборы. Их оплачивает получатель отдельно; бесплатная доставка от 99 € покрывает только перевозку';
}
