// Variant snapshots contain their own price, image, sources and specifications
export const hasVariants = product => Array.isArray(product?.variants) && product.variants.length > 0;
export const snapshots = product => hasVariants(product) ? product.variants : [product];
export function resolveVariant(product, variantId) {
  if (!hasVariants(product)) return product;
  return product.variants.find(v => v.id === (variantId || product.defaultVariantId)) || (!variantId ? product.variants[0] : null);
}
export function confirmedPrice(sku) {
  return sku && sku.priceStatus !== 'pending' && Number.isFinite(sku.price) && sku.price > 0 ? sku.price : null;
}
export const isDemoPrice = sku => !!sku && confirmedPrice(sku) === null;
// Price and availability are independent: an unavailable SKU can still have a retail price.
export const storefrontPrice = sku => sku?.storefrontRetired ? null : confirmedPrice(sku);
export function canBuy(sku) {
  if (sku?.orderConfirmationRequired) return false;
  if (sku?.saleStatus) return storefrontPrice(sku) !== null &&
    sku.serverPriceConfirmed !== false && sku.serverAvailableForCart !== false &&
    !sku.storefrontRetired && sku.saleStatus !== 'unavailable';
  return storefrontPrice(sku) !== null && !sku.storefrontRetired &&
    sku.serverAvailableForCart !== false &&
    sku.serverSourcingAvailability !== 'unavailable' &&
    !['unavailable','out-of-stock','outOfStock','discontinued'].includes(sku.availabilityStatus);
}
export function catalogPrice(product) {
  const variants = snapshots(product);
  const priced = variants.filter(variant => !variant.storefrontRetired);
  const prices = priced.map(storefrontPrice).filter(Number.isFinite);
  if (!prices.length) return { amount: null, min: null, max: null, from: false, demo: false };
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const pricedSku = priced.find(variant => storefrontPrice(variant) === min && !isDemoPrice(variant)) || priced.find(variant => storefrontPrice(variant) === min);
  return { amount: min, min, max, from: min !== max, demo: isDemoPrice(pricedSku) };
}
export function normalizeCart(items, products) {
  if (!Array.isArray(items)) return [];
  return items.flatMap(item => {
    if (!item || !Number.isInteger(item.qty) || item.qty < 1) return [];
    let product = products.find(p => p.id === (item.productId || item.id));
    // Preserve an old SKU link if it has since become a family's variant
    if (!product) product = products.find(p => hasVariants(p) && p.variants.some(v => v.id === item.id));
    if (!product) return [];
    let variantId = item.variantId;
    if (hasVariants(product) && !variantId) {
      const matches = product.variants.filter(v => v.id === item.id || v.label === item.size || v.sizes?.includes(item.size));
      variantId = matches.length === 1 ? matches[0].id : null;
    }
    const sku = resolveVariant(product, variantId);
    if (hasVariants(product) && (!variantId || !sku)) {
      return [{ ...item, id: product.id, productId: product.id, qty: Math.min(99,item.qty),
        variantId: null, variantLabel: null, size: '', needsVariantSelection: true }];
    }
    if (!hasVariants(product) && typeof item.size !== 'string') return [];
    return [{ ...item, id: product.id, productId: product.id, qty: Math.min(99,item.qty),
      ...(hasVariants(product) ? { variantId: sku.id, variantLabel: sku.label, size: sku.label, needsVariantSelection: false } : { variantId: product.giftBoxType ? product.id : null }) }];
  });
}
export function cartSku(item, products) {
  if (item?.needsVariantSelection) return null;
  const product = products.find(p => p.id === (item.productId || item.id));
  return product ? resolveVariant(product,item.variantId) : null;
}
export function sameCartSku(a,b) {
  return (a.productId || a.id) === (b.productId || b.id) && (a.variantId || null) === (b.variantId || null) && a.size === b.size;
}
