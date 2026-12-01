import { marketProducts } from '../market-products.js';

const migration = 'market_products_2026_12_01';

// The owner approved these retail prices and asked to list market-pickup goods
// for delivery on demand. No purchase quote or physical stock is inferred.
export async function publishMarketProducts(client) {
  const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [migration]);
  if (done.rowCount) return 0;
  let published = 0;
  for (const product of marketProducts) {
    const family = await client.query(`UPDATE catalog_products SET active=true,
      image_path=$2,brand=$3,category=$4,pet=$5,
      description=$6,details=$7::jsonb,source=$8::jsonb
      WHERE id=$1 RETURNING id`, [product.id, product.image.src, product.brand,
      product.category, product.pet, product.description, JSON.stringify(product.details),
      JSON.stringify(product)]);
    if (family.rowCount !== 1) throw new Error(`Market product missing after import: ${product.id}`);
    for (const variant of product.variants) {
      const updated = await client.query(`UPDATE catalog_variants SET
        source_price_cents=$3,
        price_override_cents=coalesce(price_override_cents,$3),
        price_confirmed=true,source_orderable=true,
        availability='source_on_demand',sale_status='available',
        tax_rate_bps=2100,display_priority=greatest(display_priority,1),
        source=$4::jsonb,updated_at=now()
        WHERE id=$1 AND product_id=$2 RETURNING id`, [variant.id, product.id,
        Math.round(variant.price * 100), JSON.stringify(variant)]);
      if (updated.rowCount !== 1) throw new Error(`Market variant missing after import: ${variant.id}`);
      published += 1;
    }
  }
  if (published !== 60) throw new Error(`Expected 60 market variants, got ${published}`);
  await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [migration]);
  return published;
}
