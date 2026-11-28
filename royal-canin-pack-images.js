// Only use a packshot when its product and printed net weight match the SKU.
export const royalCaninPackImages = new Map([
  ["rc-kitten-regular-10000g", ["rc-kitten-regular", null]],
  ["rc-labrador-adult-wet-140g", ["rc-labrador-adult-wet-140g", null]],
  ["rc-persian-10000g", ["rc-persian", null]],
  ["rc-sterilised-10000g", ["rc-sterilised", null]],
  ["rc-sterilised-400g", ["rc-sterilised", null]],
  ["rc-sterilised-senior-3500g", ["rc-sterilised-senior", null]],
  ["royalcanin-11fd4a79-85g", ["royalcanin-11fd4a79", null]],
  ["royalcanin-6542b0c4-85g", ["royalcanin-6542b0c4", null]],
  ["royalcanin-676d439a-85g", ["royalcanin-676d439a", null]],
  ["royalcanin-aad6d1bc-85g", ["royalcanin-aad6d1bc", null]],
  ["royalcanin-d861a238-85g", ["royalcanin-d861a238", null]]
]);

export const royalCaninPackImageUrl = sku =>
  `https://img.catmandog.es/assets/royal-canin-packs-2026-11-28/editorial/${sku}-studio-v1.webp`;
