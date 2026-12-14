import test from 'node:test';
import assert from 'node:assert/strict';
import { decemberProducts } from '../market-december-products.js';
import { applyServerCatalog } from '../server-prices.js';
import { defaultVariantId, detailVariantId } from '../product-default.js';
import { resolveVariant } from '../variants.js';
import { seoProductForId } from '../seo-products.js';
import { seoDocument } from '../server/seo.js';
import { products as bootProducts } from '../data.js';

test('all multi-option families keep their configured detail SKU independently of API order', () => {
  for (const original of bootProducts.filter(p => p.variants?.length > 1)) {
    const product = structuredClone(original);
    const rows = snapshot(product);
    const expected = original.defaultVariantId || original.variants[0].defaultVariantId || original.variants[0].id;
    for (const row of rows) row.priceCents = 100;
    applyServerCatalog([product], [], rows);
    assert.equal(detailVariantId(product, product.id), expected, product.id);
    for (const row of rows)
      assert.equal(detailVariantId(product, product.id, row.variant_id), row.variant_id);
  }
});

function snapshot(product) {
  return product.variants.map(sku => ({
    product_id: product.id, variant_id: sku.id, category: product.category,
    name: product.name, pet: product.pet, label: sku.label, display_priority: 1,
    variant_image_path: sku.image.src, price_confirmed: true, source_orderable: true,
    sale_status: 'available', availability: 'source_on_demand',
    orderable: true, price_accepted: true, priceCents: Math.round(sku.price * 100),
    pickupAvailable: false, availableForCart: true
  })).reverse();
}

test('published family and explicit SKU links keep the rendered price and image after catalog hydration', async () => {
  for (const product of decemberProducts) {
    const rows = snapshot(product);
    const db = { async query(sql) {
      return { rows: sql.includes('SELECT v.id AS variant_id,v.product_id,p.name') ?
        rows.map(({ priceCents, pickupAvailable, ...row }) => ({ ...row, source_price_cents: priceCents })) : [] };
    } };
    const products = [structuredClone(product)];
    applyServerCatalog(products, [], rows);
    const current = products[0];
    const path = seoProductForId(product.id).path;
    for (const requested of [null, ...rows.map(row => row.variant_id)]) {
      const expected = requested || product.defaultVariantId;
      const sku = resolveVariant(current, detailVariantId(current, product.id, requested));
      assert.equal(sku.id, expected);
      const html = await seoDocument(path, db, requested);
      const offer = [...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/gu)]
        .map(match => JSON.parse(match[1])).find(item => item['@type'] === 'Product');
      assert.equal(offer?.sku, expected, path);
      assert.equal(Number(offer.offers.price), sku.price);
      assert.equal(offer.image[0], sku.image.src);
    }
  }
});

test('a temporary fallback never replaces the configured option or an explicit link', () => {
  const product = structuredClone(decemberProducts.find(p => p.id === 'cmd-local-arquivet'));
  const products = [product];
  const rows = snapshot(product);
  const preferred = product.defaultVariantId;
  const other = rows[0].variant_id;
  rows[0].pickupAvailable = true;
  applyServerCatalog(products, [], rows);
  assert.equal(detailVariantId(product, product.id), other);
  assert.equal(detailVariantId(product, product.id, preferred), preferred);
  assert.equal(detailVariantId(product, preferred), preferred);
  rows[0].pickupAvailable = false;
  applyServerCatalog(products, [], rows.filter(row => row.variant_id !== preferred));
  assert.equal(detailVariantId(product, product.id), other);
  applyServerCatalog(products, [], rows);
  assert.equal(detailVariantId(product, product.id), preferred);
  assert.equal(defaultVariantId(product, rows.map(row => ({ ...row, orderable: row.variant_id !== preferred }))), other);
});

test('food shelf weight order does not replace the configured product detail pack', () => {
  const product = { id: 'food', category: 'Корм', defaultVariantId: 'large', variants: [
    { id: 'large', label: '2 kg', price: 20, image: { src: 'large.webp' } },
    { id: 'small', label: '400 g', price: 5, image: { src: 'small.webp' } }
  ] };
  applyServerCatalog([product], [], snapshot(product));
  assert.equal(product.defaultVariantId, 'small');
  assert.equal(detailVariantId(product, product.id), 'large');
  assert.equal(detailVariantId(product, product.id, 'small'), 'small');
});
