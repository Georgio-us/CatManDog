// Royal Canin restricts veterinary diets for the TIENDA online account.
export const retiredRoyalCaninVeterinaryIds = [
  "royalcanin-5c2e58b7",
  "royalcanin-c1fbc2a8",
  "royalcanin-1a4d5753",
  "royalcanin-e29af258",
  "royalcanin-b96b1ee0",
  "royalcanin-ce70b2a8",
  "royalcanin-b298cb91",
  "royalcanin-8ffe447c",
  "royalcanin-db40d730",
  "royalcanin-dce3f76e",
  "royalcanin-f055ffce",
  "royalcanin-475d5e2b",
  "royalcanin-3e9915b4",
  "royalcanin-86568be1",
  "royalcanin-8ae2a1d3",
  "royalcanin-955edaaa",
  "royalcanin-97849099",
  "royal-canin-gastrointestinal-kitten-dry",
];

// IDs removed from the active assortment.
// Historical order items keep their own name and price snapshots.
export const retiredGiftConceptIds = ['gift-visit', 'gift-season', 'gift-personal', 'elf-hat'];

// Owner decision, 17 Dec 2026. No matching pack in Yagu, Albet or Distrivet.
// Keep product records and slugs for history and possible reactivation.
export const archivedTreatIds = [
  'tc-0e0e3831a6', // catit-creamy-assorti
  'tc-82b5e1f561', // catit-creamy-kuritsa-s-yagnenkom
  'tc-c4fc3a3e21', // catit-creamy-losos-s-krevetkami
  'tc-629d7d8db7', // gimcat-nutri-malt-bites
  'tc-719843e78f', // gimcat-nutri-pockets-syr
  'tc-5477267745', // gimcat-pasta-s-taurinom
  'tc-bfbb53d6d1', // gimcat-trava-v-lotke
  'tc-06a4db0143', // kit-cat-freezebites-kuritsa
  'tc-1877f4a340', // kit-cat-freezebites-losos
  'tc-f617e6e32b', // vitakraft-cat-yums-kuritsa
  'tc-24dd160a68', // vitakraft-liquid-snack-kuritsa-s-taurinom
];

export const retiredProductIds = new Set([
  ...archivedTreatIds,
  ...retiredGiftConceptIds,
  "fountain",
  "catit-pixi-smart",
  "catit-pixi-wireless",
  "catit-pixi-easy-clean",
  "catit-pixi-filters-3",
  "balcony-net",
  "mesh",
  "trixie-balcony-rail",
  "window-hammock",
  "trixie-balcony-chair",
  "kong-scrunchie",
  "kong-cork-feather",
  "kong-caterpillar",
  "kong-noodles",
  "kong-sardine",
  "catit-mini-flower",
  "catit-flower",
  "catit-flower-mat",
  "dashi-pixie",
  "tarhong-meow",
  "tarhong-boho",
  "tarhong-flower-cat",
  "faire-greenpaws-refillable",
  "faire-greenpaws-refill",
  "faire-foggy-dog-sushi",
  "faire-simply-b-happy-cat",
  "faire-pearhead-ornament",
  "faire-egg-cloud-cat",
  "faire-justcool-cat-a6",
  "faire-cat-box-gingerbread",
  "litter",
  "carrier",
  "brush",
  "harness",
  "mineral-litter",
  "tray-basic",
  "tray-high",
  "tray-covered",
  "litter-scoop",
  "collar",
  "bed-cloud",
  "carrier-capsule",
  "nail-clippers",
  "grooming-glove",
  "halloween-bandana",
  "birthday-bandana",
  ...retiredRoyalCaninVeterinaryIds
]);
export function applyCatalogPolicy(products) {
  return products.filter(product => !retiredProductIds.has(product.id));
}
