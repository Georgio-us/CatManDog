// The same catalog snapshot reaches the renderer as SQL rows and the browser as public rows.
function priced(row) {
  if (!row?.orderable || !row.price_accepted) return false;
  const cents = row.sale_price_cents ?? row.priceCents;
  return Number.isInteger(cents) && cents > 0;
}

export const searchSaleVariant = row => row?.sale_status !== 'unavailable' && priced(row);

const preferredStock = row => ((row.pickup_available ?? row.pickupAvailable) ||
  row.product_id?.startsWith('cmd-gift-box-')) && priced(row);

// Compare the labelled size, never the shipping weight or number of colours.
function sizeOf({ label = '' }) {
  const text = String(label).replace(/(\d)\s+(?=\d{3}\b)/gu, '$1').replaceAll(',', '.');
  const letter = text.match(/(?:^|\s)(XXS|XS|S|M|L|XL|XXL|XXXL)(?:\s|$)/u);
  if (letter) return ['size', ['XXS','XS','S','M','L','XL','XXL','XXXL'].indexOf(letter[1])];
  const numbered = text.match(/(?:^|\s)T(\d+)\b/u);
  if (numbered) return ['T', Number(numbered[1])];
  if (/малая|большая/iu.test(text)) return ['bowl', /большая/iu.test(text) ? 2 : 1];
  const tubes = text.match(/^(?:Короб (\d+) пачек × )?(\d+) (?:тюбик|× 14 г)/iu);
  if (tubes) return ['tubes', Number(tubes[1] || 1) * Number(tubes[2])];
  if (/^\d+(?:\.\d+)?(?: × \d+(?:\.\d+)?){1,2} см$/iu.test(text)) {
    const sides = text.slice(0, -3).split(' × ').map(Number);
    return ['dimensions' + sides.length, sides.reduce((a,b) => a * b)];
  }
  const unit = text.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(кг|kg|г|g|мл|ml|л|l)(?:\s|$)/iu);
  if (!unit) return null;
  const scale = /^(кг|kg|л|l)$/iu.test(unit[2]) ? 1000 : 1;
  return [/г|g/iu.test(unit[2]) ? 'mass' : 'volume', Math.round(Number(unit[1]) * scale)];
}

function middleSizes(rows, configured) {
  if (rows.length < 2) return rows;
  const sizes = rows.map(sizeOf);
  if (!sizes.every(size => size && size[0] === sizes[0][0])) return rows;
  const values = [...new Set(sizes.map(size => size[1]))].sort((a,b) => a - b);
  // A trial pouch paired only with a standard bag of dry cat food.
  const standardBag = rows[0].food_type === 'dry' && rows[0].pet === 'cat' &&
    sizes[0][0] === 'mass' && values.length === 2 && values[0] < 1000 &&
    values[1] >= 1500 && values[1] <= 2000;
  const target = values[standardBag ? 1 : Math.floor((values.length - 1) / 2)];
  const matches = rows.filter((_, i) => sizes[i][1] === target);
  if (matches.length > 1 && values.length > 1 && configured?.label) {
    const colour = configured.label.split(/\s+(?:·\s+)?(?:XXS|XS|S|M|L|XL|XXL|XXXL|T\d+)\b/u)[0];
    const sameColour = matches.filter(row => row.label.startsWith(colour + ' '));
    if (sameColour.length) return sameColour;
  }
  return matches;
}

export function defaultVariantId(product, rows) {
  const deliverable = rows.filter(row => searchSaleVariant(row) &&
    (row.delivery_available ?? row.deliveryAvailable));
  const preferred = product?.defaultVariantId || product?.variants?.[0]?.defaultVariantId ||
    product?.variants?.[0]?.id;
  if (deliverable.length) rows = middleSizes(deliverable, rows.find(row => row.variant_id === preferred));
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
