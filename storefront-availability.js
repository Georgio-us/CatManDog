import { productDeliveryKind } from './delivery-timing.js';

const labels = {
  ru: { available: 'Доступно', preorder: 'Под заказ', unavailable: 'Недоступно', pickup: 'Возможен самовывоз' },
  en: { available: "Available", preorder: "Special order", unavailable: "Unavailable", pickup: "Available for collection" },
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

// The shelf can promote one stocked size. Explicit SKU links stay scoped to that SKU.
export function stockedListingVariant(product) {
  const available = product.variants?.filter(v => v.serverAvailableForCart !== false &&
    v.serverPriceConfirmed !== false && shopAvailability(product, v).pickup);
  return available?.find(v => v.id === product.detailVariantId) || available?.[0];
}

export function listingAvailability(product, variants, language) {
  const states = variants.map(sku => shopAvailability(product, sku, language));
  const first = states.find(s => s.status === 'available') || states.find(s => s.status === 'preorder') || states[0];
  return states.find(s => s.pickup) || first;
}
