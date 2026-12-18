// Validate the new snapshot before applyServerCatalog mutates the boot catalog.
export function validCatalogResponse(rows, { productId, expectedSku, minimum = 0 } = {}) {
  if (!Array.isArray(rows) || !rows.length || rows.length < minimum) return false;
  const seen = new Set();
  let matched = !productId;
  for (const row of rows) {
    if (!row?.product_id || !row.variant_id || seen.has(row.variant_id)) return false;
    seen.add(row.variant_id);
    if (row.product_id === productId && (!expectedSku || row.variant_id === expectedSku)) matched = true;
  }
  return matched;
}
