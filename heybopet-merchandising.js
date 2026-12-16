// These families take a request first. The shop confirms availability before payment.
export const heyboConfirmationFamilies = new Set([
  'heybopet-faucet-fountain',
  'heybopet-induction-fountain',
  'heybopet-app-fountain',
  'heybopet-feeder',
  'heybopet-camera-feeder',
  'heybopet-dual-feeder',
  'heybopet-hair-removal-litter-box',
  'heybopet-protective-liner',
  'heybopet-drying-cabinet',
  'heybopet-fresh-food-cooker',
  'heybopet-open-litter-box'
]);

// Keep all models in the internal ledger. Only these stocked units go on the shelf.
export const heyboStockSkus = ['heybopet-hb-pwfs-s30s-white', 'heybopet-pwf-filters-3-box'];
export function heyboStockAllows(row, quantity = 1) {
  if (!row.product_id?.startsWith('heybopet-')) return true;
  return heyboStockSkus.includes(row.variant_id) && row.availability === 'on_hand' &&
    Number(row.stock_quantity) - Number(row.reserved_quantity || 0) -
      Number(row.committed_quantity || 0) >= quantity;
}
