import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../data.js';
import { catalogGroup, filterCatalog } from '../catalog-listing.js';
import { seoProducts } from '../seo-products.js';
import { seoCategoryForPath } from '../seo-categories.js';
import { productSection, productTrail } from '../product-navigation.js';
import { storefrontHref } from '../storefront-language-routes.js';
import { seoDocument } from '../server/seo.js';

const published = seoProducts.filter(entry => entry.indexable);
const byId = new Map(products.map(product => [product.id, product]));
const languages = ['es', 'ru', 'uk'];

test('localized product pages share a permanent catalog trail and reciprocal language URLs', async () => {
  const parents = new Map();
  const descriptions = new Map();
  for (const entry of published) {
    const product = byId.get(entry.id);
    const section = productSection(entry, product);
    const category = seoCategoryForPath(section);
    if (category && product) {
      assert.equal(catalogGroup(product), category.group, entry.id);
      assert.ok([category.pet, 'both'].includes(product.pet), entry.id);
    }
    for (const language of languages) {
      const path = storefrontHref(entry.path, language);
      const trail = productTrail(entry, product, language, 'Item');
      const parent = trail.at(-2);
      assert.ok(parent.label && parent.href, path);
      if (category) {
        if (!parents.has(parent.href)) parents.set(parent.href, await seoDocument(parent.href));
        assert.ok(parents.get(parent.href).includes('href="' + path + '"'), path);
      }
      // Database-only recipes need the live catalog snapshot to render their body.
      if (!product) continue;
      const html = await seoDocument(path);
      assert.ok(html.includes('rel="canonical" href="https://catmandog.es' + path + '"'), path);
      assert.equal(html.match(/<h1\b/gu)?.length, 1, path);
      const description = html.match(/<p class="editorial-deck">([^<]+)<\/p>/u)?.[1]?.trim();
      assert.ok(description, path);
      assert.notEqual(description, html.match(/<h1>([^<]+)<\/h1>/u)?.[1], path);
      const key = language + ':' + description;
      assert.ok(!descriptions.has(key), 'Duplicate product copy: ' + descriptions.get(key) + ' and ' + path);
      descriptions.set(key, path);
      assert.equal(html.match(/schema\.org\/BreadcrumbList/gu)?.length, 1, path);
      assert.deepEqual([...html.matchAll(/itemprop="position" content="(\d+)"/gu)].map(m => Number(m[1])),
        trail.map((_, i) => i + 1), path);
      for (const { href } of trail.slice(0, -1))
        assert.ok(html.includes('itemprop="item" href="' + href.replaceAll('&', '&amp;') + '"'), path);
      for (const lang of languages)
        assert.ok(html.includes('hreflang="' + lang + '" href="https://catmandog.es' + storefrontHref(entry.path, lang) + '"'), path);
    }
  }
});

test('each filtered parent contains its own product and keeps unlike accessories apart', () => {
  const selections = new Map();
  for (const entry of published) {
    const p = byId.get(entry.id);
    const href = productTrail(entry, p, 'ru', 'Item').at(-2).href;
    if (!href.includes('?')) continue;
    if (!selections.has(href)) {
      const params = new URLSearchParams(href.split('?')[1]);
      selections.set(href, filterCatalog(products, params, { language: 'ru', translate: s => s }).map(item => item.id));
    }
    assert.ok(selections.get(href).includes(entry.id), entry.id);
  }
  for (const [feature, id, exclude] of [
    ['beds', 'cmd-market-020', 'cmd-market-034'],
    ['scratchers', 'cmd-market-032', 'cmd-market-003'],
    ['cat-trees', 'cmd-market-034', 'cmd-market-032'],
    ['wall', 'cats-atelier-sh-m-da100', 'cats-atelier-co-m-60']
  ]) {
    const sets = [...selections].filter(([url]) => url.endsWith('feature=' + feature));
    assert.ok(sets.some(([, ids]) => ids.includes(id)), feature);
    assert.ok(sets.every(([, ids]) => !ids.includes(exclude)), feature);
  }
});
