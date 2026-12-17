import { expectedSeoState } from './seo-verdict.mjs';
import { catalogEditorialContent } from '../catalog-editorial-content.js';
import { catsAtelierProducts } from '../cats-atelier-products.js';
import { products } from '../data.js';
import { seoProducts } from '../seo-products.js';
import { stockSeoCopy } from '../stock-seo-copy.js';
import { seoWave2Copy } from '../seo-wave2-copy.js';
import { readFile } from 'node:fs/promises';

const editorial = new Set(Object.keys(catalogEditorialContent));
const stock = new Set(Object.keys(stockSeoCopy));
const wave2 = new Set(Object.keys(seoWave2Copy));
const atelier = new Set(catsAtelierProducts.map(product => product.id));
const catalogNames = new Map(products.map(product => [product.id, product.name]));
const families = seoProducts.map(product => ({
  id: product.id,
  name: product.name || catalogNames.get(product.id) || product.id,
  path: product.path,
  indexable: product.indexable,
  copyEvidence: editorial.has(product.id) ? 'three-language-editorial'
    : stock.has(product.id) ? 'specific-spanish-seo'
      : wave2.has(product.id) ? 'three-language-wave2'
        : atelier.has(product.id) ? 'three-language-structured-atelier'
          : 'unclassified'
}));

const result = {
  code: {
    families: families.length,
    indexable: families.filter(item => item.indexable).length,
    noindex: families.filter(item => !item.indexable).length,
    threeLanguageEditorial: families.filter(item => item.copyEvidence === 'three-language-editorial').length,
    specificSpanishSeo: families.filter(item => item.copyEvidence === 'specific-spanish-seo').length,
    threeLanguageWave2: families.filter(item => item.copyEvidence === 'three-language-wave2').length,
    threeLanguageStructuredAtelier: families.filter(item => item.copyEvidence === 'three-language-structured-atelier').length,
    unclassified: families.filter(item => item.copyEvidence === 'unclassified').length,
    indexableUnclassified: families.filter(item => item.indexable && item.copyEvidence === 'unclassified').length,
    noindexUnclassified: families.filter(item => !item.indexable && item.copyEvidence === 'unclassified').length
  }
};

const catalogFileIndex = process.argv.indexOf('--catalog-file');
if (process.argv.includes('--live') || catalogFileIndex !== -1) {
  const catalog = catalogFileIndex !== -1
    ? JSON.parse(await readFile(process.argv[catalogFileIndex + 1], 'utf8'))
    : await (async () => {
      const response = await fetch('https://catmandog.es/api/catalog');
      if (!response.ok) throw new Error(`Public catalog returned ${response.status}`);
      return response.json();
    })();
  const rows = catalog.variants;
  const liveIds = new Set(rows.map(row => row.product_id));
  const knownIds = new Set(families.map(item => item.id));
  const variantsByFamily = new Map();
  for (const row of rows) {
    if (!variantsByFamily.has(row.product_id)) variantsByFamily.set(row.product_id, []);
    variantsByFamily.get(row.product_id).push(row);
  }
  // Inventory only. seo-verify is the sole publication verdict.
  const assessed = families.map((item, index) => {
    const variants = variantsByFamily.get(item.id) || [];
    const state = expectedSeoState(seoProducts[index], variants);
    return { ...item, state, indexable:state === 'published', variants:variants.length };
  });
  result.live = {
    variants:rows.length, families:liveIds.size,
    familiesWithoutPermanentUrl:[...liveIds].filter(id => !knownIds.has(id)),
    states:Object.fromEntries([...new Set(assessed.map(item => item.state))]
      .map(state => [state, assessed.filter(item => item.state === state).length]))
  };
  if (process.argv.includes('--details')) result.families = assessed;
}

if (process.argv.includes('--details') && !result.families) result.families = families;
console.log(JSON.stringify(result, null, 2));
