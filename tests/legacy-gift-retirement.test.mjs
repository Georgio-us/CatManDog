import test from 'node:test';
import assert from 'node:assert/strict';
import { products, catalogProducts } from '../data.js';
import { catalogRows } from '../server/catalog.js';
import { seoDocument } from '../server/seo.js';

test('retired gift boxes and costume accessories disappear from the catalog and their old URLs', async () => {
  const retiredPages = {
    'gift-visit': 'nabor-v-gosti-s-podarkom',
    'gift-season': 'sezonnyi-nabor-prazdnik-s-khvostikom',
    'gift-personal': 'nabor-ego-osobennyi-den',
    'birthday-bandana': 'bandana-birthday-star',
    'halloween-bandana': 'bandana-pumpkin-mood',
    'elf-hat': 'prazdnichnaya-shapochka-little-elf'
  };
  const bootIds = new Set([...products, ...catalogProducts].map(product => product.id));
  const seedIds = new Set(catalogRows().map(row => row.product.id));
  for (const [id, path] of Object.entries(retiredPages)) {
    assert.equal(bootIds.has(id), false, id);
    assert.equal(seedIds.has(id), false, id);
    assert.equal(await seoDocument('/producto/' + path), null, id);
  }
});
