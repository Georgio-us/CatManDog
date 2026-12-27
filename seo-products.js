import { catalogHeading } from './catalog-heading.js';
import { heyboConfirmationFamilies } from './heybopet-merchandising.js';
import { retiredProductIds } from './catalog-policy.js';
import { seoProductSlugs } from './seo-product-slugs.js?v=rc-energy-4300-20261210';
import { stockSeoCopy } from './stock-seo-copy.js?v=open-seo-audit-20261125';
import { seoWave2Copy } from './seo-wave2-copy.js';

// Explicit SEO release list. The live catalog and page checks are audited separately.
// Keep this list explicit: a newly imported product must not become indexable by accident.
const releasedByCategory = {
  '/catalogo': [
    'cmd-local-stroller', 'cmd-local-stripes', 'cmd-local-arquivet', 'cmd-local-nobleza',
    'cmd-local-mesh', 'cmd-local-yellow', 'cmd-local-kmt', 'cmd-local-water', 'cmd-local-bamboo',
    'dog-duvo-inox-flat', 'dog-duvo-inox-double',
    // Organic release approved 2026-12-01. Exact supplier identifiers and some sizes are pending.
    'cmd-market-001', 'cmd-market-003', 'cmd-market-004', 'cmd-market-005',
    'cmd-market-006', 'cmd-market-007', 'cmd-market-008', 'cmd-market-009',
    'cmd-market-010', 'cmd-market-011', 'cmd-market-012', 'cmd-market-013',
    'cmd-market-014', 'cmd-market-015', 'cmd-market-016', 'cmd-market-017',
    'cmd-market-019', 'cmd-market-020', 'cmd-market-021', 'cmd-market-022',
    'cmd-market-023', 'cmd-market-hoppyd-bed', 'cmd-market-027', 'cmd-market-yommy-pads',
    'cmd-market-032', 'cmd-market-033', 'cmd-market-034', 'cmd-market-035',
    'cmd-market-036', 'cmd-market-037', 'cmd-market-038', 'cmd-market-039',
    'cmd-market-040', 'cmd-market-041', 'cmd-market-042', 'cmd-market-043',
    'cmd-market-044', 'cmd-market-045', 'cmd-market-046', 'cmd-market-047',
    'cmd-market-048', 'cmd-market-049', 'cmd-market-angelpet-8', 'cmd-market-050', 'cmd-market-051',
    'cmd-market-052', 'cmd-market-053', 'cmd-market-056', 'cmd-market-057',
    'cmd-market-058', 'cmd-market-059', 'cmd-market-060', 'cmd-market-061',
    'cmd-market-062', 'cmd-market-063', 'cmd-market-064', 'cmd-market-065',
    'tc-636d6973f1', 'yagu-2170005',
    'dog-nutriplus-wet-lamb', 'dog-yagu-donut-turquoise', 'dog-yagu-harness-blue',
    'dog-mp-sensibowl-slomo', 'dog-duvo-huggi-rabbit', 'yagu-7500815',
    'yagu-7845778', 'yagu-7517046', 'yagu-7514634',
    'yagu-misi-pana', 'yagu-beti-prints', 'yagu-cubo-pana-green',
    'yagu-roma-prints', 'yagu-nico-cieza', 'yagu-cosmo-pana-ancha-t2',
    'yagu-1127850-studio', 'yagu-1127836-studio', 'yagu-1127841-studio',
    'yagu-9235150-studio', 'yagu-7588782-studio', 'yagu-1126841-studio',
    'yagu-1126845-studio', 'tc-0c0460f2f4', 'tc-157b188bba',
    'tc-ea417c8cdd', 'tc-b85b72cc24', 'yagu-2170014',
    'tc-7934eaf44b', 'tc-bfbb53d6d1', 'yagu-7515812',
    'yagu-7514968-studio', 'yagu-7815320',
    'cmd-gift-box-dog-classic', 'cmd-gift-box-dog-play', 'cmd-gift-box-mix', 'cmd-gift-box-churu-12', 'dog-ownat-wetline-chicken',
    'rc-labrador-adult-wet-140g',
    'yagu-7510074-studio', 'yagu-7510082-studio', 'yagu-7514697-studio',
    'yagu-7514626', 'yagu-7514629', 'yagu-7570678-studio',
    'yagu-7570675-studio', 'yagu-7515817', 'yagu-7514696-studio',
    'yagu-7515988', 'yagu-7515987-studio', 'yagu-7517019',
    'yagu-duvo-cotton-bone-xs', 'heybopet-hb-pwfs-s30s',
    'heybopet-pwf-filters-3', 'yagu-M0295-studio',
    'cat-litter-sanicat-clumping-unscented-8l', 'cat-litter-uniko-tofu-18l',
    'yagu-navy-louise-bag', 'yagu-donut-neutral', 'yagu-donut-pana',
    'yagu-gulliver-pana-green', 'yagu-sorolla-backpack',
    'cat-litter-yommy-tofu-lavanda-6l',
    'yagu-7571307-studio', 'yagu-7571313-studio',
    'yagu-7514503-activity', 'yagu-7521059-toy',
    'yagu-7521060-toy', 'yagu-7517033-toy',
    'yagu-7517023-toy', 'yagu-7512843-toy',
    'yagu-7571304-toy', 'yagu-7571301-toy',
    'yagu-7571305-toy', 'yagu-7571300-toy',
    'yagu-7571319-toy', 'yagu-9235142',
    'yagu-9235121', 'yagu-9235036',
    'yagu-9235123', 'yagu-9235071',
    'yagu-9235038', 'yagu-9235044',
    'yagu-7552371', 'yagu-2170001', 'yagu-2170004',
    'tc-5477267745', 'tc-b5a74b28d5',
    'cats-atelier-sh-m-da100', 'cats-atelier-sh-w-a60',
    'cats-atelier-st-mb-f', 'cats-atelier-sh-m-w95-sl',
    'cats-atelier-sh-m-w75-sl', 'cats-atelier-sh-m-w75-ur',
    'cats-atelier-sh-m-w95-ur', 'cats-atelier-sh-f-60',
    'cats-atelier-sh-w-f75', 'cats-atelier-sh-w-f75-g',
    'cats-atelier-sh-w-f60-g', 'cats-atelier-sh-m-a60',
    'cats-atelier-sh-m-a75', 'cats-atelier-sh-m-a75-g',
    'cats-atelier-sh-m-w75-sr', 'cats-atelier-sh-m-w95-ul',
    'cats-atelier-sh-m-w75-ul', 'cats-atelier-sh-w-w95-ul',
    'cats-atelier-sh-w-w95-ur', 'cats-atelier-sh-w-a60-g',
    'cats-atelier-sh-m-a60-g', 'cats-atelier-sh-m-w95-sp',
    'cats-atelier-st-wb-f', 'cats-atelier-rd-st',
    'cats-atelier-sh-m-a95',
    'cats-atelier-co-m-60', 'cats-atelier-co-w-a60',
    'cats-atelier-co-w-95', 'cats-atelier-co-m-75',
    'cats-atelier-co-m-95', 'cats-atelier-co-m-100',
    'cats-atelier-ma-w-60', 'cats-atelier-ma-w-95',
    'cats-atelier-ma-m-60', 'cats-atelier-ma-m-75',
    'cats-atelier-ma-m-95', 'cats-atelier-ma-m-100',
    'cats-atelier-co-w-f60', 'cats-atelier-co-w-f75'
  ],
  '/catalogo/gatos/pienso-seco': [
    'advance-gastro-sensitive-1500g',
    'leonardo-granula-start',
    'rc-sterilised-senior', 'rc-maine-coon', 'rc-british',
    'rc-sterilised', 'leonardo-poultry', 'acana-grasslands', 'orijen-original',
    'rc-kitten', 'leonardo-salmon', 'rc-digestive', 'ownat-classic-kitten',
    'ownat-classic-daily-care', 'ownat-classic-fish', 'ownat-classic-light',
    'ownat-classic-hairball', 'ownat-classic-sterilized', 'ownat-just-adult-chicken',
    'ownat-just-sterilized', 'ownat-just-sterilized-fish',
    'ownat-author-fresh-oily-fish-poultry', 'ownat-author-sterilized-fresh-chicken',
    'acana-first-feast', 'acana-indoor', 'acana-bountiful', 'acana-homestead',
    'acana-wild-prairie', 'acana-pacifica', 'acana-hp-indoor',
    'orijen-six-fish', 'orijen-kitten', 'orijen-guardian8',
    'orijen-fit-trim', 'orijen-regional-red',
    'rc-fit', 'rc-indoor', 'rc-kitten-regular', 'rc-mother-babycat',
    'rc-hairball', 'rc-sensible', 'leonardo-light', 'leonardo-kitten',
    'leonardo-adult-duck', 'leonardo-maxi', 'leonardo-kitten-gf',
    'leonardo-fresh-beef', 'leonardo-fresh-duck', 'leonardo-fresh-salmon',
    'rc-urinary', 'rc-light', 'leonardo-senior', 'leonardo-senior-gf',
    'leonardo-complete', 'rc-persian', 'rc-persian-kitten', 'rc-sphynx-adult', 'leonardo-fish', 'leonardo-lamb'
  ],
  '/catalogo/gatos/comida-humeda': [
    'royalcanin-0eae4742', 'royalcanin-d3493c23', 'royalcanin-6542b0c4',
    'royalcanin-7661a067', 'royalcanin-47767475', 'royalcanin-da9b039e',
    'leonardo-wet-salmon', 'leonardo-wet-herring', 'leonardo-wet-lamb',
    'leonardo-wet-venison', 'leonardo-wet-poultry-egg', 'leonardo-wet-pure-beef',
    'royalcanin-1fdaaee6', 'royalcanin-78dac31b', 'royalcanin-11fd4a79',
    'royalcanin-b348c5c6', 'royalcanin-04439e9c', 'royalcanin-92ee61fb',
    'royalcanin-5536b29b', 'royalcanin-a78036ba', 'royalcanin-c23304f8',
    'royalcanin-aad6d1bc',
    'royalcanin-676d439a', 'royalcanin-96e21d56', 'royalcanin-99cd69dd',
    'royalcanin-5dbd7826', 'royalcanin-0a55a9ec',
    'royalcanin-a85257e1', 'royalcanin-77b93f1a',
    'rc-wet', 'leonardo-chicken', 'leonardo-turkey',
    'leonardo-wet-pure-chicken', 'royalcanin-93e8aeca',
    'acana-wet-beef', 'acana-wet-chicken', 'acana-wet-kitten',
    'acana-wet-lamb', 'acana-wet-salmon', 'acana-wet-tuna',
    'leonardo-wet-kitten', 'leonardo-wet-rabbit', 'leonardo-wet-buffalo',
    'leonardo-wet-pheasant', 'leonardo-wet-lamb-cranberry',
    'leonardo-wet-duck-cheese', 'leonardo-wet-fish-shrimp',
    'leonardo-wet-trout-catnip', 'leonardo-wet-meat-menu',
    'leonardo-wet-senior-beef', 'leonardo-wet-beef-vegetables',
    'leonardo-wet-venison-blueberries',
    'leonardo-wet-senior-chicken', 'leonardo-wet-quality-kitten',
    'leonardo-wet-quality-poultry', 'leonardo-wet-quality-beef',
    'leonardo-wet-quality-rabbit', 'leonardo-wet-quality-ocean-fish',
    'leonardo-wet-quality-liver', 'leonardo-wet-quality-duck',
    'leonardo-wet-superior-horse', 'leonardo-wet-superior-lamb',
    'leonardo-wet-superior-duck', 'leonardo-wet-superior-turkey',
    'leonardo-wet-superior-chicken', 'leonardo-wet-superior-beef',
    'leonardo-wet-pulled-beef', 'leonardo-wet-pulled-chicken',
    'leonardo-wet-pulled-duck', 'leonardo-wet-pulled-lamb',
    'leonardo-wet-pulled-turkey',
    'leonardo-wet-pure-turkey', 'royalcanin-8d039848',
    'royalcanin-659556dc', 'royalcanin-a510d4e9',
    'royalcanin-f2600773', 'royalcanin-d861a238',
    'royalcanin-6168e429', 'royalcanin-e34b38d7',
    'royalcanin-9f8011d7', 'royalcanin-7f8c2e4e', 'rc-kitten-jelly'
  ],
  '/catalogo/gatos/premios': [
    'tc-0e0e3831a6', 'tc-24dd160a68', 'tc-f617e6e32b',
    'tc-2b64c192f5',
    'tc-61ec2b29f1', 'tc-db3fbe95f1',
    'tc-0ed7b07305', 'tc-4b391892b7', 'tc-57f941fe4f',
    'tc-185b159101', 'tc-5da4b0e874', 'tc-0206d66a70',
    'tc-4e50c58957', 'tc-0707caf730', 'tc-768abf17c2',
    'tc-dc3d6d94c2', 'tc-713f42fb9a',
    'cmd-source-694e05cdc1b2582c',
    'tc-82b5e1f561', 'tc-c4fc3a3e21', 'tc-719843e78f',
    'tc-06a4db0143', 'tc-1877f4a340', 'tc-b121011ccc'
  ],
  '/catalogo/perros/cuidado': [
    'cmd-local-nails', 'cmd-local-oval', 'cmd-local-rectangle', 'cmd-local-diapers',
    'cmd-local-wraps', 'cmd-local-yommy', 'cmd-local-uniko',
    'albet-116094-250ml',
    'albet-buddycare-2in1-shampoo-500ml',
    'albet-103010-200ml',
    'albet-103058-200ml',
  ],
  '/catalogo/perros/pienso-seco': [
    'rc-maxi-puppy',
    'rc-energy-4300-15kg',
    'rc-labrador-puppy-3kg', 'rc-labrador-puppy-12kg',
    'rc-labrador-adult-3kg', 'rc-labrador-adult-12kg',
    'rc-labrador-sterilised-12kg', 'rc-labrador-adult5-12kg',
    'cmd-source-f025a9dbc9d479c7', 'cmd-source-39c2d5db76be47f7',
    'cmd-source-5d1bd37fc7a7c699', 'cmd-source-c26796839ace4c6e',
    'cmd-source-3b6cbf7e0c31efab', 'cmd-source-0f4a3ef9889b8ff3',
    'cmd-source-95203d59566cbe4d', 'cmd-source-90d2d4b6858c08cd',
    'cmd-source-67755e1e1068c6f6', 'cmd-source-11acbc9ed4d69f1c',
    'cmd-source-5902317db04f9f0e', 'cmd-source-3e01ebf957337e76',
    'cmd-source-6d56f8fb416a81c4', 'royal-canin-chihuahua-adult',
    'dog-orijen-fit-trim',
    'dog-orijen-original', 'dog-orijen-puppy', 'dog-orijen-six-fish',
    'dog-orijen-small-breed', 'cmd-source-classics-red-meat',
    'cmd-source-classics-wild-coast', 'cmd-source-puppy-small-breed',
    'cmd-source-acana-senior', 'dog-rc-mini-adult',
    'dog-rc-medium-adult', 'dog-rc-mini-digestive',
    'dog-ownat-ultra-medium', 'dog-ownat-just-gf-chicken',
    'dog-ownat-gf-prime', 'dog-ownat-author-duck',
    'dog-rc-mini-puppy', 'dog-rc-maxi-adult', 'dog-ownat-classic-complet'
  ],
  '/catalogo/perros/premios': [
    'dog-true-origins-wild-lamb-salmon-100g', 'rc-training-treats-110g',
    'yagu-40BW822-studio', 'yagu-40BW230-studio',
    'churu-dog-chicken', 'churu-dog-tuna-pack4', 'churu-dog-tuna-pack8',
    'churu-dog-tuna-bites', 'churu-dog-salmon-pack4', 'churu-dog-salmon-pack8',
    'churu-dog-salmon-bites', 'churu-dog-cheese-pack4', 'churu-dog-cheese-pack8',
    'churu-dog-cheese-bites', 'churu-dog-chicken-pack8', 'churu-dog-chicken-bites',
    'yagu-7570677-studio', 'yagu-7570651-studio', 'yagu-7516214-studio'
  ],
  '/catalogo/gatos/arena': [
    'yagu-7514697-studio', 'yagu-7514696-studio', 'yagu-2170005', 'yagu-2170001',
    'yagu-2170004', 'cat-litter-sanicat-clumping-unscented-8l', 'yagu-2170014',
    'cat-litter-uniko-tofu-18l', 'cat-litter-yommy-tofu-lavanda-6l'
  ],
  '/catalogo/gatos/areneros': [
    'yagu-9235036', 'yagu-9235123', 'yagu-9235142', 'yagu-9235121', 'yagu-9235150-studio',
    'yagu-9235071', 'heybopet-open-litter-box', 'heybopet-hair-removal-litter-box',
    'heybopet-protective-liner'
  ]
};
const releasedCategoryById = new Map(Object.entries(releasedByCategory)
  .flatMap(([categoryPath, ids]) => ids.map(id => [id, categoryPath])));

// Owner-approved organic pages for the current Hill’s and Advance families.
const searchListingWithoutPurchase = new Set([
  "hills-ster",
  "advance-urinary",
  "hills-kitten",
  "advance-wet",
  "hills-wet",
  "advance-sterilised",
  "hills-digestion",
  "advance-kitten",
  "hills-urinary",
  "advance-sensitive",
  "hills-hairball",
  "advance-hairball",
  "hills-adult-chicken",
  "advance-adult",
  "hills-ster-salmon",
  "advance-sensitive-adult",
  "hills-ster-duck",
  "advance-junior",
  "hills-mature-ster",
  "advance-senior",
  "hills-sensitive",
  "advance-wet-ster-turkey",
  "hills-senior11",
  "advance-wet-adult",
  "hills-adult-lamb",
  "advance-wet-kitten",
  "hills-kitten-regular",
  "advance-wet-deli-tuna",
  "hills-light",
  "advance-wet-deli-turkey",
  "hills-perfect-weight",
  "advance-wet-deli-chicken",
  "hills-kitten-digestion",
  "advance-wet-deli-salmon",
  "hills-hypoallergenic",
  "advance-wet-kitten-chicken",
  "hills-wet-mousse-salmon",
  "advance-wet-recovery",
  "hills-wet-kitten",
  "advance-wet-renal",
  "hills-wet-adult-chicken-mousse",
  "advance-wet-sterilised-cod",
  "hills-wet-adult-salmon-mousse",
  "advance-wet-urinary",
  "hills-wet-turkey",
  "advance-wet-weight-balance",
  "hills-wet-digestion",
  "hills-wet-fish",
  "hills-wet-ster-chicken-mousse",
  "hills-wet-senior-vitality",
  "hills-wet-adult-chicken",
  "hills-wet-adult-beef",
  "hills-wet-kitten-turkey",
  "hills-wet-kitten-fish",
  "hills-wet-kitten-mother",
  "hills-wet-mature-chicken",
  "hills-wet-mature-sterilised",
  "hills-wet-sterilised-turkey",
  "hills-wet-sterilised-trout",
  "hills-wet-adult-mix",
  "hills-wet-kitten-mix",
  "hills-wet-light-mix",
  "hills-wet-perfect-weight-mix",
  "hills-wet-sterilised-mix",
  "hills-wet-sterilised-meat-fish",
  "hills-wet-sterilised-salmon",
  "hills-wet-cd-stress-chicken-stew",
  "hills-wet-84c83496",
  "hills-wet-43f33709",
  "hills-wet-fcae66af",
  "hills-wet-5d47b053",
  "hills-wet-741ce6ac",
  "hills-wet-3e2a1a71",
  "hills-wet-4e422946",
  "hills-wet-455d9020",
  "hills-wet-ff59af26",
  "hills-wet-93eb5a88",
  "hills-wet-0637713f",
  "hills-wet-35883719",
  "hills-wet-59c92e72",
  "hills-wet-39b05056",
  "hills-wet-d365388e",
  "hills-wet-0295886f",
  "hills-wet-957babc5",
  "hills-wet-fde8dc60",
  "hills-wet-a11884d0",
  "hills-wet-e9c06900",
  "hills-wet-5870554d",
  "hills-wet-61fa56ea",
  "hills-wet-4ade1f05",
  "hills-wet-21a67454",
  "hills-wet-a93b1999",
  "hills-wet-f2f234bf",
  "hills-wet-868091cf",
  "hills-wet-b35fc3b5",
  "hills-wet-e2a61dad",
  "hills-wet-aea119a2"
]);

const editorialOverrides = {
  'orijen-regional-red': {
    localizedTitles: { ru: 'ORIJEN Regional Red для кошек', uk: 'ORIJEN Regional Red для котів' }
  },
  'cmd-source-6d56f8fb416a81c4': {
    localizedTitles: { ru: 'ORIJEN Regional Red для собак', uk: 'ORIJEN Regional Red для собак' }
  },
  'yagu-7515988': {
    localizedTitles: {
      ru: 'Duvo+ - коврик для вылизывания, сиреневый',
      uk: 'Duvo+ - килимок для вилизування, бузковий'
    }
  },
  'yagu-7515987-studio': {
    localizedTitles: {
      ru: 'Duvo+ - коврик для вылизывания, серый',
      uk: 'Duvo+ - килимок для вилизування, сірий'
    }
  },
  'rc-sterilised': {
    title: 'Royal Canin Sterilised 37 - pienso seco para gatos',
    description: 'Pienso seco Royal Canin Sterilised 37 para gatos esterilizados de 1 a 7 años. Su contenido moderado de grasa y su equilibrio de minerales se adaptan a esta etapa; disponible en varias bolsas.'
  }
};

// Retain the old paths so the server can return Gone for retired products.
const retiredProductPaths = new Set(Object.entries(seoProductSlugs)
  .filter(([id]) => retiredProductIds.has(id)).map(([, slug]) => `/producto/${slug}`));
export const isRetiredProductPath = pathname => retiredProductPaths.has(pathname);

// Every public product has a stable URL. Search indexing is released separately.
export const seoProducts = Object.entries(seoProductSlugs)
  .filter(([id]) => !retiredProductIds.has(id)).map(([id, slug]) => ({
  id,
  path: `/producto/${slug}`,
  categoryPath: releasedCategoryById.get(id) || '/catalogo',
  indexable: releasedCategoryById.has(id) || searchListingWithoutPurchase.has(id) || heyboConfirmationFamilies.has(id),
  searchListingWithoutPurchase: searchListingWithoutPurchase.has(id),
  ...(editorialOverrides[id] || {}),
  ...(stockSeoCopy[id] || {}),
  ...(seoWave2Copy[id] || {})
}));

const byPath = new Map(seoProducts.map(product => [product.path, product]));
const byId = new Map(seoProducts.map(product => [product.id, product]));

export const seoProductForPath = pathname => byPath.get(pathname) || null;
export const seoProductForId = id => byId.get(id) || null;
// These cards need the same distinguishing detail before and after hydration.
export function productDetailHeading(id, language) {
  const page = seoProductForId(id);
  return catalogHeading(id, language, page?.localizedTitles
    ? (language === 'es' ? page.name : page.localizedTitles[language]) : undefined);
}

export const productHref = id => seoProductForId(id)?.path || `#/product/${encodeURIComponent(id)}`;
