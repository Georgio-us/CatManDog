import test from 'node:test';
import assert from 'node:assert/strict';
import { submitOrderReviews } from '../server/product-reviews.js';
import { renderProductReviews } from '../product-reviews.js';

const token = '1'.repeat(64);

test('order review passes the store score and SKU scores to storage independently', async () => {
  const db = {
    async query(sql, values) {
      assert.match(sql, /INSERT INTO store_reviews/);
      assert.match(sql, /INSERT INTO product_reviews/);
      assert.equal(values[4], 5);
      assert.equal(values[5], 'Arrived on time');
      assert.deepEqual(JSON.parse(values[2]), [{ variantid: 'test-sku', rating: 3, comment: 'Large kibble' }]);
      return { rows: [{ allowed: true, number: 'CMD-123', store_added: true, products_added: 1 }] };
    }
  };
  const result = await submitOrderReviews(db, { token, name: 'Ana',
    store: { rating: 5, comment: 'Arrived on time' },
    products: [{ variantId: 'test-sku', rating: 3, comment: 'Large kibble' }] });
  assert.deepEqual(result.notification, { number: 'CMD-123', storeRating: 5, products: 1 });
});

test('repeated SKU or a request without ratings is rejected before storage', async () => {
  const db = { query: () => assert.fail('Invalid reviews cannot touch storage') };
  const product = { variantId: 'test-sku', rating: 4, comment: '' };
  await assert.rejects(submitOrderReviews(db, { token, name: 'Ana', store: null, products: [] }), { status: 400 });
  await assert.rejects(submitOrderReviews(db, { token, name: 'Ana',
    store: { rating: 5, comment: '' }, products: [product, product] }), { status: 400 });
});

test('public store and SKU ratings have separate accessible headings', () => {
  const review = { average: 5, count: 1, reviews: [{ name: 'Ana', rating: 5, comment: 'Thank you' }] };
  assert.match(renderProductReviews(review, 'ru', 'store'), /aria-label="Отзывы о CatManDog"/u);
  assert.match(renderProductReviews(review, 'ru'), /aria-label="Отзывы о товаре"/u);
  assert.equal(renderProductReviews({ count: 0 }, 'ru', 'store'), '');
});
