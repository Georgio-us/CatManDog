import { queryIntent } from './search-query.js';
import { catalogHeading } from './catalog-heading.js';
import { hasOffer } from './sku-offers.js';
import { catalogCollection } from './catalog-collections.js';
import { catalogPrice, canBuy, resolveVariant, snapshots } from './variants.js';
import { foodCategoryForQuery, matchesFoodCategory, searchCatalog } from './catalog-search.js';
import { homeGroupForProduct, matchesPet, matchesHomeFeature, matchesHomePrice, homePriceVariant, withinBudget, prioritizeCatalogCategory, prioritizePetCatalog } from './home-catalog.js';
import { keepUnavailableLast } from './catalog-stock-sort.js';

export const catalogBatchSize = 24;
// These trays, scoops and litter mat are supplied under the broad care category.
const trayAccessories = new Set(['cmd-market-014', 'cmd-market-015', 'cmd-market-016', 'cmd-market-023', 'cmd-market-048']);
const dentalSnack = 'tc-2b64c192f5';
export function catalogGroup(product) {
  if (product.id === dentalSnack) return 'treats';
  return trayAccessories.has(product.id) ? 'trays' : homeGroupForProduct(product);
}
export function categoryKey(product) {
  if (product.id === dentalSnack) return 'Лакомства';
  if (trayAccessories.has(product.id) || ['Лотки', 'Лотки и гигиена'].includes(product.category)) return 'Наполнитель';
  return product.category;
}
export const categoryLabel = name => name === 'Наполнитель' ? 'Наполнители и лотки' : name;

export function catalogCategories(items, categories, pet) {
  if (!pet) return categories;
  const matching = new Set(items.filter(product => matchesPet(product, pet)).map(categoryKey));
  return categories.filter(category => matching.has(category));
}

// Restrict the search index and price facets to the discounted formats.
export function offerProducts(items) {
  return items.flatMap(product => {
    const variants = snapshots(product).filter(hasOffer);
    if (!variants.length) return [];
    return product.variants?.length
      ? variants.map(sku => ({ ...product, variants: [sku], defaultVariantId: sku.id }))
      : [product];
  });
}

const displayedMinPrice = product => catalogPrice(product).min;

export function catalogShownCount(params, total) {
  const requested = Number(params.get('shown'));
  return Math.min(total, Number.isSafeInteger(requested) ? Math.max(catalogBatchSize, requested) : catalogBatchSize);
}

export function catalogBrandFilterValue(brand, pet) {
  return pet === 'dog' && brand === 'Orijen' ? 'ORIJEN' : brand;
}

export function normalizeCatalogParams(params) {
  if (['Игрушки', 'Аксессуары'].includes(params.get('category'))) params.set('category', 'Игрушки и аксессуары');
  if (['Лотки', 'Лотки и гигиена'].includes(params.get('category'))) params.set('category', 'Наполнитель');
  const brand = params.get('brand');
  const filterBrand = catalogBrandFilterValue(brand, params.get('pet'));
  if (filterBrand !== brand) params.set('brand', filterBrand);
  return params;
}

export function filterCatalog(items, params, { translate, language, priceLimit = Infinity, matchedVariants }) {
  const { pet, category, group, brand, feature, maxPrice, foodType, q = '', sort } = Object.fromEntries(params);
  const filterBrand = catalogBrandFilterValue(brand, pet);
  const collection = catalogCollection(group, feature);
  const popular = !sort || sort === 'popular';
  const offersOnly = params.get('offers') === '1';
  const budget = Math.min(maxPrice ? Number(maxPrice) : priceLimit, q ? queryIntent(q).maxPrice : Infinity);
  const limited = budget !== Infinity;
  let list = (offersOnly ? offerProducts(items) : items).filter(product =>
    (!pet || matchesPet(product, pet)) &&
    (!category || categoryKey(product) === category) &&
    (!group || catalogGroup(product) === group) &&
    (!(group || category === 'Корм') || !filterBrand || catalogBrandFilterValue(product.brand, pet) === filterBrand) &&
    (!group || !feature || (collection ? collection.ids.has(product.id) : matchesHomeFeature(product, group, feature))) &&
    (category !== 'Корм' || !foodType || product.foodType === foodType) &&
    (!limited || matchesHomePrice(product, budget)));

  if (!offersOnly && !q && popular) list = category || group
    ? prioritizeCatalogCategory(list, category, group) : prioritizePetCatalog(list, pet);
  if (q) {
    const exactFormat = /\d\s*(?:kg|кг|g|г|ml|мл|l|л)(?![\p{L}])/iu.test(q);
    const foodCategory = foodCategoryForQuery(q);
    list = findStoreProducts(list, q, translate, false, language, budget).map(({ entry: { product }, variant: { sku } }) => {
      if (matchedVariants && product.variants?.length > 1 && (limited ||
          (!foodCategory && (sku.id !== resolveVariant(product)?.id || exactFormat)))) {
        matchedVariants.set(product.id, sku);
      }
      return product;
    });
  }
  if (limited && matchedVariants && !q) {
    for (const product of list) {
      if (product.variants?.length > 1) matchedVariants.set(product.id, homePriceVariant(product, budget));
    }
  }
  if (popular && q.trim().toLowerCase() === 'cat’s atelier') {
    list.sort((a, b) => Number(b.productType === 'window') - Number(a.productType === 'window'));
  }

  const shownPrice = product => matchedVariants?.get(product.id)?.price ?? snapshots(product).find(hasOffer)?.price ?? displayedMinPrice(product);
  if (sort === 'low') list.sort((a, b) => (shownPrice(a) ?? Infinity) - (shownPrice(b) ?? Infinity));
  if (sort === 'high') list.sort((a, b) => {
    const left = shownPrice(a);
    const right = shownPrice(b);
    if (left === null) return right === null ? 0 : 1;
    return right === null ? -1 : right - left;
  });
  if (sort === 'name') list.sort((a, b) => translate(a.name).localeCompare(translate(b.name), language));
  return keepUnavailableLast(list);
}

// Build the localized entries once per keystroke for products and phrase suggestions.
export function storeSearch(list, translate, language, budget = Infinity) {
  language = language?.split('-')[0];
  const entries = list.map(product=>({
    product, group: catalogGroup(product),
    title: catalogHeading(product.id,language,translate(product.name)),
    brand: product.brand,
    details: [product.name, language === 'es' || language === 'uk' ? translate(product.name) : '', translate(product.category), translate(product.tag||''), translate(product.description||''), ...(product.details||[]).map(translate)].join(' '),
    variants: snapshots(product).filter(sku=>!sku.storefrontRetired && (budget === Infinity || withinBudget(sku,budget))).toSorted((a,b)=>Number(hasOffer(b))-Number(hasOffer(a))||Number(b.id===product.defaultVariantId)-Number(a.id===product.defaultVariantId)).map(sku=>({
      sku,
      label: [sku.label, sku.weight, ...(sku.sizes||[]), sku.manufacturerSku, sku.model].filter(Boolean).join(' '),
      available: canBuy(sku)
    }))
  }));
  return (query, alternatives = false) => {
    const foodType = foodCategoryForQuery(query);
    if (!foodType) return searchCatalog(entries, query, {alternatives});
    return entries.flatMap(entry => {
      if (!matchesFoodCategory(entry.product, foodType)) return [];
      const variant = entry.variants.find(item=>item.available) || entry.variants[0];
      return variant ? [{entry,variant}] : [];
    }).sort((a,b)=>Number(b.variant.available)-Number(a.variant.available));
  };
}

export function findStoreProducts(list, query, translate, alternatives = false, language, budget = Infinity) {
  return query.trim() ? storeSearch(list, translate, language, budget)(query, alternatives) : [];
}
