import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { products } from '../data.js';
import { catalogEditorialNext } from '../catalog-editorial-next.js';
import { editorialEs, editorialUk } from '../locales/editorial-translations.js';
import { seoProductForId, productDetailHeading } from '../seo-products.js';
import { seoDocument, serveSeo } from '../server/seo.js';
import { accessoryDetail } from '../accessory-ui.js';

const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

test('the verified recipes are indexable with distinct copy in three languages', async () => {
  const entries = Object.entries(catalogEditorialNext);
  assert.equal(entries.length, 31);
  const descriptions = [new Set(), new Set(), new Set()];
  const sitemap = await readFile(new URL('../sitemap.xml', import.meta.url), 'utf8');
  let variantCount = 0;

  for (const [id, copy] of entries) {
    const product = products.find(item => item.id === id);
    const seo = seoProductForId(id);
    assert.ok(product && seo, id);
    assert.equal(product.description, copy.description, id);
    assert.deepEqual(product.details, copy.details, id);
    assert.equal(seo.indexable, true, id);
    assert.equal(sitemap.includes(`https://catmandog.es${seo.path}</loc>`), true, id);
    assert.match(copy.source, /^https:\/\//u, id);
    assert.equal(copy.details.length, 3, id);

    const translations = [copy.description, copy.esDescription, copy.ukDescription];
    for (const [index, description] of translations.entries()) {
      assert.ok(description.length > 100, `${id}: language ${index}`);
      assert.equal(descriptions[index].has(description), false, `${id}: duplicate in language ${index}`);
      descriptions[index].add(description);
    }
    assert.equal(editorialEs[copy.description], copy.esDescription, id);
    assert.equal(editorialUk[copy.description], copy.ukDescription, id);
    assert.doesNotMatch(copy.esDescription, /[А-Яа-яЁё]/u, id);
    for (let i = 0; i < copy.details.length; i += 1) {
      assert.equal(editorialEs[copy.details[i]], copy.esDetails[i], `${id}: Spanish detail ${i}`);
      assert.equal(editorialUk[copy.details[i]], copy.ukDetails[i], `${id}: Ukrainian detail ${i}`);
    }
    assert.doesNotMatch([copy.description, copy.esDescription, copy.ukDescription,
      ...copy.details, ...copy.esDetails, ...copy.ukDetails].join(' '),
    /свежая вода|agua fresca|свіжа вода|норму кормления|ración diaria|фасовку выберите/iu, id);

    for (const variant of product.variants || []) {
      assert.equal(variant.description, copy.description, `${id}: ${variant.id}`);
      assert.deepEqual(variant.details, copy.details, `${id}: ${variant.id}`);
      variantCount += 1;
    }
    const html = await seoDocument(seo.path);
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/u, id);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://catmandog.es${seo.path}">`, 'u'), id);
    let headers;
    const response = { writeHead(_status, value) { headers = value; }, end() {} };
    assert.equal(await serveSeo({ method: 'HEAD' }, response, seo.path), true, id);
    assert.equal(headers['X-Robots-Tag'], undefined, id);
    assert.ok(html.includes(escapeHtml(copy.esDescription)), `${id}: Spanish HTML`);
    for (const detail of copy.esDetails) assert.ok(html.includes(escapeHtml(detail)), `${id}: HTML detail`);
    assert.doesNotMatch(html.match(/<main id="app" data-server-content>([\s\S]*?)<\/main>/u)?.[1] || '',
      /[А-Яа-яЁё]/u, `${id}: Russian in Spanish HTML`);
  }
  assert.equal(variantCount, 57);
});

test('Spanish product detail uses kg instead of a Cyrillic unit', () => {
  const product = products.find(item => item.id === 'rc-urinary');
  const html = accessoryDetail(product, {
    crumbs: () => '', imageBlock: () => '', escape: value => value,
    icon: () => '', favorites: [], goodTogether: () => '',
    money: value => `${value.toFixed(2)} €`, translate: value => value,
    variantId: product.variants[0].id, quantity: 1, language: 'es'
  });
  assert.match(html, /\s\/ kg</u);
  assert.doesNotMatch(html, /\s\/ кг</u);
});

test('Regional Red and Duvo+ retain species or colour in localized headings after variant selection', async () => {
  for (const id of ['orijen-regional-red', 'cmd-source-6d56f8fb416a81c4', 'yagu-7515988', 'yagu-7515987-studio']) {
    const product = products.find(item => item.id === id);
    const seo = seoProductForId(id);
    for (const language of ['ru', 'uk', 'es']) {
      const detailHeading = productDetailHeading(id, language);
      if (language === 'es' && !seo.name) {
        assert.equal(detailHeading, undefined);
        continue;
      }
      assert.ok(detailHeading);
      const html = await seoDocument((language === 'es' ? '' : '/' + language) + seo.path);
      assert.ok(html.includes(`<h1>${detailHeading}</h1>`), id);
      for (const variant of product.variants || []) {
        const rendered = accessoryDetail(product, {
          crumbs: () => '', imageBlock: () => '', escape: value => value,
          icon: () => '', favorites: [], goodTogether: () => '',
          money: value => String(value), translate: value => value,
          variantId: variant.id, language, detailHeading
        });
        assert.ok(rendered.includes(`<h1>${detailHeading}</h1>`), variant.id);
      }
    }
  }
});

test('GimCat Malt-Soft Extra has Ukrainian copy and all three sizes', async () => {
  const page = await seoDocument('/uk' + seoProductForId('tc-84ace3f3f7').path);
  assert.match(page, /мальт-паста для котів/u);
  assert.match(page, /Тюбики 20, 50 та 100 г/u);
  assert.doesNotMatch(page, /для кошек|Фасовка|Выберите/u);
});
