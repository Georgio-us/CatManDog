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

// Publication is independent of warehouse quantities.
export const heyboPublishedSkus = ['heybopet-hb-pwfs-s30s-white', 'heybopet-pwf-filters-3-box'];
export function heyboPublished(row) {
  return !row.product_id?.startsWith('heybopet-') || heyboPublishedSkus.includes(row.variant_id);
}
