import { productDeliveryKind } from './delivery-timing.js';

const labels = {
  ru: { available: 'Доступно', preorder: 'Под заказ', unavailable: 'Недоступно', pickup: 'Возможен самовывоз' },
  es: { available: 'Disponible', preorder: 'Por encargo', unavailable: 'No disponible', pickup: 'Recogida disponible' },
  uk: { available: 'Доступно', preorder: 'Під замовлення', unavailable: 'Недоступно', pickup: 'Можливий самовивіз' }
};

// Sourcing describes how we fulfil the order. Only exceptional delivery changes the public label.
export function shopAvailability(product, sku, language = 'ru') {
  const copy = labels[language] || labels.ru;
  const sale = sku.saleStatus ?? sku.sale_status;
  const pickup = (sku.pickupAvailable ?? sku.pickup_available) === true;
  const kind = productDeliveryKind(product, { ...sku, pickupAvailable: pickup });
  const unavailable = sale === 'unavailable' || sku.storefrontRetired ||
    (!sale && (sku.serverSourcingAvailability || sku.availabilityStatus) === 'unavailable');
  const preorder = sale === 'preorder' || sku.orderConfirmationRequired || (!pickup && kind !== 'standard');
  const status = unavailable ? 'unavailable' : preorder ? 'preorder' : 'available';
  return { status, label: copy[status], pickup: status === 'available' && pickup ? copy.pickup : '',
    timing: status === 'preorder' && kind === 'standard' ? 'supplier' : kind };
}

export function listingAvailability(product, variants, language) {
  const states = variants.map(sku => shopAvailability(product, sku, language));
  const first = states.find(s => s.status === 'available') || states.find(s => s.status === 'preorder') || states[0];
  return { ...first, pickup: states.every(s => s.pickup) ? first?.pickup : '' };
}
