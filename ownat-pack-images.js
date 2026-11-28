// Only formats with packaging evidence specific to the listed SKU.
export const ownatPackImages = new Map([
  ['ownat-classic-sterilized-031583', 'ownat-classic-sterilized'],
  ['dog-ownat-ultra-medium-031674', 'dog-ownat-ultra-medium'],
  ['dog-ownat-wetline-chicken-057019', 'dog-ownat-wetline-chicken']
]);

export const ownatPackImageUrl = sku =>
  `https://img.catmandog.es/assets/ownat-studio-2026-11-28/editorial/${sku}-studio-v1.webp`;
