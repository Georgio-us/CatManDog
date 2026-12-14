// The same catalog snapshot reaches the renderer as SQL rows and the browser as public rows.
function priced(row) {
  if (!row?.orderable || !row.price_accepted) return false;
  const cents = row.sale_price_cents ?? row.priceCents;
  return Number.isInteger(cents) && cents > 0;
}

export const searchSaleVariant = row => row?.sale_status !== 'unavailable' && priced(row);

const preferredStock = row => ((row.pickup_available ?? row.pickupAvailable) ||
  row.product_id?.startsWith('cmd-gift-box-')) && priced(row);

export function defaultVariantId(product, rows) {
  const deliverable = rows.filter(row => row.category === 'Корм' && searchSaleVariant(row) &&
    (row.delivery_available ?? row.deliveryAvailable));
  if (deliverable.length) rows = deliverable;
  const winner = rows.find(row => row.detailPreferred && searchSaleVariant(row) &&
    (row.delivery_available ?? row.deliveryAvailable));
  if (winner) return winner.variant_id;
  const preferred = product?.defaultVariantId || product?.variants?.[0]?.defaultVariantId ||
    product?.variants?.[0]?.id;
  const configured = rows.find(row => row.variant_id === preferred);
  for (const eligible of [preferredStock, searchSaleVariant]) {
    if (configured && eligible(configured)) return preferred;
    const fallback = rows.find(eligible);
    if (fallback) return fallback.variant_id;
  }
  return configured?.variant_id || rows[0]?.variant_id || preferred;
}

// Explicit variant URLs and legacy SKU paths take precedence over the family default.
export function detailVariantId(product, pathId, requested) {
  return requested || (pathId !== product.id ? pathId : product.detailVariantId ||
    product.defaultVariantId || product.variants?.[0]?.id);
}
