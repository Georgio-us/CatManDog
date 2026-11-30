import assert from 'node:assert/strict';
import test from 'node:test';
import { variantHref } from '../variant-url.js';
import { seoDocument } from '../server/seo.js';

test('switching a package changes only the variant parameter on the current page', () => {
  assert.equal(
    variantHref('https://catmandog.es/ru/producto/royal-canin-kitten?variant=rc-kitten-regular-2000g',
      'rc-kitten-regular-400g'),
    '/ru/producto/royal-canin-kitten?variant=rc-kitten-regular-400g');
  assert.equal(
    variantHref('https://catmandog.es/producto/royal-canin-kitten?pickup=1&variant=old',
      'rc-kitten-regular-4000g'),
    '/producto/royal-canin-kitten?pickup=1&variant=rc-kitten-regular-4000g');
  assert.equal(
    variantHref('https://catmandog.es/#/product/royal-canin-kitten?pickup=1&variant=old',
      'rc-kitten-regular-10000g'),
    '/#/product/royal-canin-kitten?pickup=1&variant=rc-kitten-regular-10000g');
});

test('family page exposes package links while keeping the family canonical', async () => {
  const html = await seoDocument('/producto/royal-canin-kitten');
  assert.match(html, /rel="canonical" href="https:\/\/catmandog\.es\/producto\/royal-canin-kitten"/u);
  for (const id of ['rc-kitten-regular-400g', 'rc-kitten-regular-2000g',
    'rc-kitten-regular-4000g', 'rc-kitten-regular-10000g']) {
    assert.ok(html.includes(`/producto/royal-canin-kitten?variant=${id}`), id);
  }
});
