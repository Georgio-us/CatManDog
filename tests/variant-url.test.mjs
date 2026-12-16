import assert from 'node:assert/strict';
import test from 'node:test';
import { variantHref } from '../variant-url.js';
import { seoDocument, serveMerchantFeed } from '../server/seo.js';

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

test('server HTML and Merchant use the live SKU family when the boot product has one pack', async () => {
  const productId = 'cmd-source-f025a9dbc9d479c7';
  const path = '/producto/acana-adult-dog';
  const base = { product_id: productId, name: 'ACANA Adult Dog', brand: 'ACANA',
    image_path: 'https://img.catmandog.es/assets/acana-adult-dog.webp',
    price_override_cents: 1999, source_price_cents: 1999, price_confirmed: true,
    sale_status: 'available', availability: 'on_hand', reserved_quantity: 0,
    committed_quantity: 0 };
  const rows = [
    { ...base, variant_id: 'acana-adult-dog-11-4kg', label: '11,4 кг', stock_quantity: 2 },
    { ...base, variant_id: 'cmd-source-sku-b9eb52eae7a1fdfa', label: '2 кг', stock_quantity: 1 },
    { ...base, variant_id: 'cmd-source-sku-056ca5c0a341fff1', label: '6 кг', stock_quantity: 0, sale_status: 'unavailable' }
  ];
  const db = { query: async sql => ({ rows: sql.includes('FROM catalog_variants v JOIN catalog_products p') ? rows : [] }) };
  for (const prefix of ['', '/ru', '/uk']) {
    const html = await seoDocument(prefix + path, db, rows[1].variant_id);
    assert.match(html, new RegExp(`rel="canonical" href="https://catmandog.es${prefix}${path}"`, 'u'));
    assert.match(html, /aria-disabled="true">6 (кг|kg)/u);
    assert.ok(!html.includes(`href="${prefix}${path}?variant=${rows[2].variant_id}"`));
    for (const row of rows.slice(0, 2)) assert.ok(html.includes(`href="${prefix}${path}?variant=${row.variant_id}"`), `${prefix} ${row.variant_id}`);
  }
  const response = { body: '', writeHead() {}, end(value) { this.body = value; } };
  await serveMerchantFeed({ method: 'GET' }, response, '/google-products.xml', db);
  const items = [...response.body.matchAll(/<item>(.*?)<\/item>/gu)].map(match => match[1]);
  assert.equal(items.length, 2);
  for (const item of items) {
    assert.match(item, /<g:item_group_id>cmd-source-f025a9dbc9d479c7<\/g:item_group_id>/u);
    assert.match(item, /<g:item_group_title>Pienso seco para perros ACANA Adult Dog<\/g:item_group_title>/u);
    assert.match(item, /<g:variant_option><g:name>tamaño<\/g:name><g:value>[^<]+<\/g:value><\/g:variant_option>/u);
    assert.match(item, /<g:size>[^<]+<\/g:size>/u);
  }
});
