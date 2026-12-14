import { decemberProducts } from '../market-december-products.js';
import { marketProducts } from '../market-products.js';

const migration = 'market_products_2026_12_01';
const copyMigration = 'market_organic_copy_2026_12_01';
const previousDescriptions = new Map([
  ['cmd-market-042', 'Небольшой оранжевый ажурный мяч для игры с собакой. Полая форма с прорезями отличается от более крупного оранжевого мяча в подборке.'],
  ['cmd-market-046', 'Плотно сплетённый красно-белый канатный мяч для игры с собакой. На рыночном ценнике указан диаметр 8 см.']
]);

export async function publishMarketOrganicCopy(client) {
  const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [copyMigration]);
  if (done.rowCount) return;
  for (const [id, previous] of previousDescriptions) {
    const { description } = marketProducts.find(product => product.id === id);
    await client.query(`UPDATE catalog_products SET description=$2,
      source=CASE WHEN source->>'description'=$3 THEN jsonb_set(source,'{description}',to_jsonb($2::text)) ELSE source END
      WHERE id=$1 AND description=$3`, [id, description, previous]);
    await client.query(`UPDATE catalog_variants SET description=$2,
      source=CASE WHEN source->>'description'=$3 THEN jsonb_set(source,'{description}',to_jsonb($2::text)) ELSE source END,
      updated_at=now() WHERE product_id=$1 AND description=$3`, [id, description, previous]);
  }
  await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [copyMigration]);
}

// The owner approved these retail prices and asked to list market-pickup goods
// for delivery on demand. No purchase quote or physical stock is inferred.
export async function publishMarketProducts(client) {
  const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [migration]);
  if (done.rowCount) return 0;
  let published = 0;
  for (const product of marketProducts) {
    if (product.id === 'cmd-market-angelpet-8') continue;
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

// Preserve warehouse movements, existing pickup eligibility and manual feed decisions.
export async function publishAngelpetBags(client) {
  const key = 'angelpet_bags_2026_12_13';
  const added = await client.query('INSERT INTO catalog_migrations(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING name', [key]);
  const copy = await client.query('INSERT INTO catalog_migrations(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING name', ['angelpet_pack_details_2026_12_13']);
  if (!added.rowCount && !copy.rowCount) return;
  for (const id of ['cmd-market-049', 'cmd-market-050', 'cmd-market-angelpet-8']) {
    const product = marketProducts.find(item => item.id === id);
    const [variant] = product.variants;
    if (!added.rowCount) {
      // Existing retail prices, images and stock are managed independently of copy.
      const fields = ({ name, description, details }) => ({ name, description, details });
      const familyCopy = { ...fields(product), localized: product.localized,
        image: product.image, variants: product.variants };
      const family = await client.query(`UPDATE catalog_products SET name=$2,
        description=$3,details=$4::jsonb,source=source || $5::jsonb WHERE id=$1`,
        [id, product.name, product.description, JSON.stringify(product.details), JSON.stringify(familyCopy)]);
      const pack = await client.query(`UPDATE catalog_variants SET description=$2,
        details=$3::jsonb,source=source || $4::jsonb,updated_at=now() WHERE id=$1 AND product_id=$1`,
        [id, variant.description, JSON.stringify(variant.details), JSON.stringify({ ...fields(variant), image: variant.image })]);
      if (family.rowCount !== 1 || pack.rowCount !== 1) throw new Error('Missing Angelpet pack ' + id);
      continue;
    }
    const updated = await client.query(`UPDATE catalog_products SET active=true,
      name=$2,image_path=$3,description=$4,details=$5::jsonb,source=source || $6::jsonb
      WHERE id=$1`, [id, product.name, product.image.src, product.description,
      JSON.stringify(product.details), JSON.stringify(product)]);
    const sku = await client.query(`UPDATE catalog_variants SET
      label=$2,image_path=NULL,description=$3,details=$4::jsonb,
      source_price_cents=$5,price_override_cents=$5,price_confirmed=true,
      source_orderable=true,sale_status='available',tax_rate_bps=2100,
      display_priority=greatest(display_priority,1),
      source=source || $6::jsonb,updated_at=now()
      WHERE id=$1 AND product_id=$1`, [id, variant.label, variant.description,
      JSON.stringify(variant.details), Math.round(variant.price * 100), JSON.stringify(variant)]);
    if (updated.rowCount !== 1 || sku.rowCount !== 1) throw new Error('Missing Angelpet product ' + id);
  }
}

const decemberFamilies = new Map(decemberProducts.flatMap(p => p.variants.map(v => [v.id, p.id])));
export const isDecemberMarketVariant = (family, id) => decemberFamilies.has(id) && decemberFamilies.get(id) === family;

// Initial import already sets source, photos and availability. Leave subsequent edits intact.
export async function publishDecemberProducts(client) {
  const added = await client.query('INSERT INTO catalog_migrations(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING name',
    ['market_on_demand_2026_12_14']);
  if (!added.rowCount) return;
  for (const product of decemberProducts) {
    await client.query('UPDATE catalog_products SET active=true WHERE id=$1', [product.id]);
    for (const variant of product.variants) {
      const updated = await client.query(`UPDATE catalog_variants SET
        source_price_cents=$3, price_override_cents=coalesce(price_override_cents,$3),
        price_confirmed=true, source_orderable=true, availability='source_on_demand',
        sale_status='available', tax_rate_bps=2100, display_priority=greatest(display_priority,1),
        updated_at=now() WHERE id=$1 AND product_id=$2`,
        [variant.id, product.id, Math.round(variant.price * 100)]);
      if (updated.rowCount !== 1) throw new Error('Missing market SKU ' + variant.id);
    }
  }
}
