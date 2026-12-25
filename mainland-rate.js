// Merchandise weight, in integer grams. All national shipments use the same tariff fallback, never carrier labels.
// Uniko Tofu 18 L and 6 L: https://pilesan.com/wp-content/uploads/2026/03/catalogo-uniko-mini_compressed.pdf
const packGrams = new Map([
  ['cat-litter-uniko-tofu-18l-pack', 7700],
  ['cat-litter-uniko-tofu-6l-pack', 2500]
]);

export function merchandiseGrams(row) {
  if (packGrams.has(row.variant_id)) return packGrams.get(row.variant_id);
  const kg = Number(row.package_weight_kg);
  if (Number.isFinite(kg) && kg > 0) return Math.max(1, Math.round(kg * 1000));
  for (const value of [row.declared_weight, row.label]) {
    const text = String(value || '').toLowerCase().replaceAll(',', '.');
    // Reject fit ranges and pet weight limits, e.g. harness size M - 6-11 kg.
    const mass = text.match(/(?:^|[·\/])\s*(?:короб\s+)?(?:(\d+)\s*[x×х]\s*)?(\d+(?:\.\d+)?)\s*(кг|kg|г|gr|g)(?![а-яa-z])/u);
    if (mass && Number(mass[2]) > 0)
      return Math.max(1, Math.round(Number(mass[1] || 1) * Number(mass[2]) * (/^(кг|kg)$/.test(mass[3]) ? 1000 : 1)));
  }
  return 0;
}

export const UNKNOWN_UNIT_GRAMS = 100;
export const MAINLAND_MAX_GRAMS = 32000;

export function mainlandRate(lines, variants, freeDelivery) {
  const byId = new Map(variants.map(v => [v.variant_id, v]));
  let grams = 0, estimatedUnits = 0;
  for (const line of lines) {
    const row = byId.get(line.variantId);
    if (!row || row.product_id !== line.productId || !Number.isInteger(line.qty) || line.qty < 1)
      throw new Error('Проверьте товары в корзине');
    const known = merchandiseGrams(row);
    if (!known) estimatedUnits += line.qty;
    grams += (known || UNKNOWN_UNIT_GRAMS) * line.qty;
  }
  if (grams > MAINLAND_MAX_GRAMS) return { available:false, reason:'mainland_over_32kg',
    grams, estimatedUnits, excessGrams:grams-MAINLAND_MAX_GRAMS };
  return { available:true, grams, estimatedUnits, deliveryCents:freeDelivery ? 0 : grams <= 20000 ? 999 : 1499 };
}
