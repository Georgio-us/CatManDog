import { decemberFoodPrices } from './december-food-prices.js';
import { isStaging } from './environment.js';
import { offerRow } from '../sku-offers.js';
import { duvoDogBowlRetailPrices } from '../duvo-dog-accessories.js';
import { merchantDeliverySkuApproved } from './merchant-delivery-assortment.js';
import { randomUUID } from 'node:crypto';
import { merchantImageUrl } from './merchant-image-urls.js';
import { products } from '../data.js';
import { acanaStudioImage, acanaStudioImages } from '../acana-variant-images.js';
import { orijenPackImages, orijenPackImageUrl } from '../orijen-pack-images.js';
import { leonardoStudioImages } from '../leonardo-variant-images.js';
import { ownatPackImages, ownatPackImageUrl } from '../ownat-pack-images.js';
import { royalCaninPackImageBatches, royalCaninOriginalPackImageUrl } from '../royal-canin-pack-images.js';
import { heyboConfirmationFamilies, heyboPublished } from '../heybopet-merchandising.js';
import { archivedTreatIds, retiredProductIds, retiredRoyalCaninVeterinaryIds, retiredGiftConceptIds } from '../catalog-policy.js';
import { snapshots, confirmedPrice, canBuy } from '../variants.js';
import { yaguRetailBenchmarks } from '../yagu-retail-benchmarks.js';
import { supplierSourcingByVariant } from './sourcing-status.js';
import { directSupplierSource, hillsAdvanceRetailPilot, withAlbetCareCost } from './direct-supplier-sources.js';
import { launchSelectedImageMap } from '../launch-selected-image-map.js';
import { selectedAcanaOrijenFormats } from '../acana-orijen-selected-formats.js';
import { salePriceDecision, yaguOwnerPrices, careOwnerPrices } from './sale-price-policy.js';
import { catalogEditorialRemaining } from '../catalog-editorial-remaining.js';
import { catalogEditorialContent } from '../catalog-editorial-content.js';
import { catalogEditorialCats } from '../catalog-editorial-cats.js';
import { catalogEditorialDogs } from '../catalog-editorial-dogs.js';
import { catalogEditorialRoyalCanin } from '../catalog-editorial-royal-canin.js';
import { catalogEditorialLeonardo } from '../catalog-editorial-leonardo.js';
import { catalogEditorialHeld } from '../catalog-editorial-held.js';
import { catalogEditorialChuruDog } from '../catalog-editorial-churu-dog.js';
import { catalogEditorialAcanaWet } from '../catalog-editorial-acana-wet.js';
import { catalogEditorialChuruCat } from '../catalog-editorial-churu-cat.js';
import { catalogEditorialNext } from '../catalog-editorial-next.js';
import { catalogEditorialGscWave } from '../catalog-editorial-gsc-wave.js';
import { catalogEditorialOwnat } from '../catalog-editorial-ownat.js';
import { catalogEditorialOpenAudit } from '../catalog-editorial-open-audit.js';
import { catalogEditorialRoyalCaninNext } from '../catalog-editorial-royal-canin-next.js';
import { catalogEditorialRoyalCaninWave3 } from '../catalog-editorial-royal-canin-wave3.js';
import { catalogEditorialLeonardoWave4 } from '../catalog-editorial-leonardo-wave4.js';
import { catalogEditorialLeonardoWave5 } from '../catalog-editorial-leonardo-wave5.js';
import { catalogEditorialWave6 } from '../catalog-editorial-wave6.js';
import { catalogEditorialWave7 } from '../catalog-editorial-wave7.js';
import { catalogEditorialLeonardoCorrections } from '../catalog-editorial-leonardo-corrections.js';
import { publishYaguToys } from './yagu-toy-publication.js';
import { publishDecemberProducts, publishAngelpetBags, publishMarketOrganicCopy, publishMarketProducts } from './market-product-publication.js';
import { catsAtelierLegacyCopy, catsAtelierProducts } from '../cats-atelier-products.js';
import { seedInitialSalesLedger } from './initial-sales-ledger.js';
import { giftBoxIds, giftBoxRemaining } from './gift-box-stock.js';

const cents = value => Number.isFinite(value) && value > 0 ? Math.round(value * 100) : null;
const imagePath = image => typeof image === 'string' ? image : image?.src || null;

export async function publishSelectedLaunchImages(client) {
  const { rows } = await client.query("SELECT name FROM catalog_migrations WHERE name='launch_selected_images_2026_11_05'");
  if (rows.length) return 0;
  let matchedProducts = 0;
  let matchedVariants = 0;
  for (const product of launchSelectedImageMap) {
    const updated = await client.query(`UPDATE catalog_products
      SET image_path=coalesce(nullif(image_path,''),$2),active=true,
        source=source-'catalogHidden'
      WHERE id=$1 RETURNING id`, [product.id, product.imagePath]);
    matchedProducts += updated.rowCount || 0;
    for (const variant of product.variants) {
      const result = await client.query(`UPDATE catalog_variants
        SET image_path=coalesce(nullif(image_path,''),$2),
          availability=CASE WHEN availability='unavailable' AND $4 THEN 'source_on_demand'
            ELSE availability END
        WHERE id=$1 AND product_id=$3`, [variant.id, variant.imagePath, product.id,
        variant.supplierCode !== '949577']);
      matchedVariants += result.rowCount || 0;
    }
  }
  if (matchedProducts === launchSelectedImageMap.length &&
      matchedVariants === launchSelectedImageMap.reduce((count, product) => count + product.variants.length, 0)) {
    await client.query("INSERT INTO catalog_migrations(name) VALUES('launch_selected_images_2026_11_05')");
  }
  return matchedProducts;
}

async function publishAcanaStudioImages(client) {
  const migration = 'acana_exact_studio_images_2026_11_28';
  const { rows } = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [migration]);
  if (rows.length) return;
  let allPresent = true;
  for (const [productId, entry] of Object.entries(acanaStudioImages)) {
    for (const grams of entry.grams) {
      const variantId = `${productId}-${grams}g`;
      const image = acanaStudioImage(productId, entry.name, grams);
      const result = await client.query(`UPDATE catalog_variants
        SET image_path=$3, source=source || jsonb_build_object('image',$4::jsonb), updated_at=now()
        WHERE id=$1 AND product_id=$2 AND image_path IS NULL`,
      [variantId, productId, image.src, JSON.stringify(image)]);
      if (!result.rowCount) {
        const existing = await client.query('SELECT 1 FROM catalog_variants WHERE id=$1 AND product_id=$2',
          [variantId, productId]);
        if (!existing.rowCount) allPresent = false;
      }
    }
    const image = acanaStudioImage(productId, entry.name, 1800);
    await client.query(`UPDATE catalog_products
      SET image_path=$2, source=source || jsonb_build_object('image',$3::jsonb)
      WHERE id=$1 AND image_path=$4`,
    [productId, image.src, JSON.stringify(image), `https://img.catmandog.es/assets/food/editorial/${productId}-v1.webp`]);
  }
  if (allPresent) await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [migration]);
}

export function catalogRows(items = products) {
  return items.filter(product => !product.gift && (!product.catalogHidden || product.giftBoxType))
    .flatMap(product => snapshots(product).map(variant => ({
    product: {
      id: product.id, name: product.name, brand: product.brand || null,
      category: product.category || null, pet: product.pet || null,
      imagePath: imagePath(product.image), description: product.description || '',
      details: Array.isArray(product.details) ? product.details : [],
      foodType: product.foodType || null, source: product
    },
    variant: {
      id: variant === product ? product.id : variant.id,
      productId: product.id,
      label: variant.label || variant.weight || product.weight || '1 шт',
      imagePath: imagePath(variant.image) !== imagePath(product.image) ? imagePath(variant.image) : null,
      description: variant.description || product.description || '',
      details: Array.isArray(variant.details) ? variant.details :
        Array.isArray(product.details) ? product.details : [],
      sourcePriceCents: cents(confirmedPrice(variant)),
      sourceOrderable: canBuy(variant),
      source: withAlbetCareCost(variant)
    }
  })));
}

export async function importCatalog(db, items = products) {
  const rows = catalogRows(items);
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(1043319)');
    for (const { product, variant } of rows) {
      await client.query(`INSERT INTO catalog_products(id,name,brand,category,pet,image_path,description,details,food_type,source,imported_at)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now()) ON CONFLICT(id) DO NOTHING`,
      [product.id, product.name, product.brand, product.category, product.pet, product.imagePath,
        product.description, JSON.stringify(product.details), product.foodType, product.source]);
      await client.query(`INSERT INTO catalog_variants(id,product_id,label,image_path,description,details,
        source_price_cents,source_orderable,availability,sale_status,source,imported_at)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,now()) ON CONFLICT(id) DO NOTHING`,
      [variant.id, variant.productId, variant.label, variant.imagePath, variant.description,
        JSON.stringify(variant.details), variant.sourcePriceCents,variant.sourceOrderable,
        variant.source.availabilityStatus === 'pending' ? 'pending' :
          variant.sourceOrderable ? 'source_on_demand' : 'unavailable',
        variant.source.saleStatus === 'unavailable' ? 'unavailable' :
          variant.source.saleStatus === 'available' ? 'available' :
          /^(?:heybo pet|heiba pet|heybopet)$/i.test(product.brand || '') ? 'preorder' :
          /^(?:advance|hill[’']s)$/i.test(product.brand || '') ? 'unavailable' : 'available',
        variant.source]);
      // A confirmed B2B purchase quote belongs in its own column. Existing owner
      // edits take precedence, and the customer price is never used as a fallback.
      if (variant.source.purchasePriceStatus === 'confirmed' &&
          variant.source.purchasePriceTaxIncluded === false &&
          cents(variant.source.purchasePrice)) {
        await client.query(`UPDATE catalog_variants SET purchase_price_cents=$2
          WHERE id=$1 AND purchase_price_cents IS NULL`,
        [variant.id, cents(variant.source.purchasePrice)]);
      }
      // A historical quote is evidence, not a currently orderable purchase cost.
      if (variant.source.purchaseQuote) {
        await client.query(`UPDATE catalog_variants
          SET source=jsonb_set(source,'{purchaseQuote}',$2::jsonb,true),updated_at=now()
          WHERE id=$1 AND source->'purchaseQuote' IS DISTINCT FROM $2::jsonb`,
        [variant.id, JSON.stringify(variant.source.purchaseQuote)]);
      }
      // Existing launch variants may have been imported before retail research was completed.
      // Fill only empty reference prices; never replace an owner-approved or edited price.
      if (Object.hasOwn(yaguRetailBenchmarks, variant.source.supplier?.sku) && variant.sourcePriceCents) {
        await client.query(`UPDATE catalog_variants SET source_price_cents=$2
          WHERE id=$1 AND source_price_cents IS NULL AND price_override_cents IS NULL
            AND price_confirmed=false`, [variant.id, variant.sourcePriceCents]);
      }
    }
    if (items === products) {
      // These prices were approved explicitly for the initial Duvo bowl release.
      for (const [code, price] of Object.entries(duvoDogBowlRetailPrices)) {
        await client.query(`UPDATE catalog_variants SET price_confirmed=true,updated_at=now()
          WHERE id=$1 AND source_price_cents=$2
            AND price_override_cents IS NULL AND price_confirmed=false`,
        [`duvo-dog-${code}`, cents(price)]);
      }
      const duvoBowlSpecsMigration = 'duvo_dog_bowls_verified_specs_2026_12_10';
      const duvoBowlSpecsDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [duvoBowlSpecsMigration]);
      if (!duvoBowlSpecsDone.rows.length) {
        const bowlRows = rows.filter(({ variant }) =>
          Object.hasOwn(duvoDogBowlRetailPrices, variant.source.supplierCode) &&
          variant.id === `duvo-dog-${variant.source.supplierCode}`);
        for (const { product, variant } of bowlRows) {
          await client.query(`UPDATE catalog_variants
            SET source=jsonb_set(source,'{ean}',to_jsonb($2::text)), updated_at=now()
            WHERE id=$1 AND product_id=$3 AND coalesce(source->>'ean','')=''`,
          [variant.id, variant.source.ean, product.id]);
          if (variant.id === 'duvo-dog-7563143') {
            const previousDescription = 'Две миски из нержавеющей стали стоят рядом на металлической подставке. Миски вынимаются по отдельности, поэтому воду можно менять независимо от корма.';
            await client.query(`UPDATE catalog_variants
              SET label=CASE WHEN label=$3 THEN $2 ELSE label END,
                  description=CASE WHEN description=$5 THEN $4 ELSE description END,
                  updated_at=now() WHERE id=$1 AND product_id=$6`,
            [variant.id, variant.label, '1 890 мл · Ø 21 см', variant.description,
              previousDescription, product.id]);
            await client.query(`UPDATE catalog_products SET description=$2
              WHERE id=$1 AND description=$3`,
            [product.id, product.description, previousDescription]);
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [duvoBowlSpecsMigration]);
      }
      const rewardRelease = 'dog_reward_prices_2026_12_22';
      const rewardApproval = await client.query('INSERT INTO catalog_migrations(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING name', [rewardRelease]);
      if (rewardApproval.rows.length) {
        await client.query(`UPDATE catalog_variants SET price_confirmed=true, updated_at=now()
          WHERE id IN ('dog-true-origins-wild-lamb-salmon-100g','rc-training-treats-110g')
          AND product_id=id AND source_price_cents=399 AND price_override_cents IS NULL`);
      }
      const albetRelease = 'albet_dog_care_prices_2026_12_14';
      const previousRelease = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [albetRelease]);
      if (!previousRelease.rows.length) {
        for (const [id, price] of [
          ['albet-116094-250ml', 689], ['albet-buddycare-2in1-shampoo-500ml', 1245],
          ['albet-103010-200ml', 949], ['albet-103058-200ml', 999]
        ]) {
          await client.query(`UPDATE catalog_variants SET price_confirmed=true,updated_at=now()
            WHERE id=$1 AND product_id=$1 AND source_price_cents=$2
              AND price_override_cents IS NULL AND price_confirmed=false`, [id, price]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [albetRelease]);
      }
      // The owner approved this exact 15 kg retail price on 2026-12-10.
      await client.query(`UPDATE catalog_variants SET price_confirmed=true,updated_at=now()
        WHERE id='rc-energy-4300-15kg' AND source_price_cents=9499
          AND price_override_cents IS NULL AND price_confirmed=false`);
      const giftRevision = 'gift_house_gallery_and_churu_toy_20261224';
      if (!(await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [giftRevision])).rows.length) {
        for (const {product} of rows) {
          if (['cmd-gift-box-dog-classic','cmd-gift-box-dog-play'].includes(product.id)) {
            await client.query(`UPDATE catalog_products SET image_path=$2, source=source || jsonb_build_object('image',$3::jsonb)
              WHERE id=$1 AND image_path='/media/gift-box-2026-11-28/house-front-black-ribbon-light-v4.webp'`,
              [product.id, product.imagePath, JSON.stringify(product.source.image)]);
          }
          if (product.id === 'cmd-gift-box-churu-12') {
            const args = [product.id, product.description, JSON.stringify(product.details),
              'Una casita regalo con doce sticks Churu individuales. Combina cuatro sabores para prepararla a tu gusto.'];
            for (const table of ['catalog_products','catalog_variants']) {
              await client.query(`UPDATE ${table} SET description=$2,details=$3::jsonb
                WHERE id=$1 AND description=$4 AND details->>1='Contiene 12 sticks Churu individuales'`, args);
            }
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)',[giftRevision]);
      }
      for (const id of giftBoxIds) await client.query(`UPDATE catalog_variants
        SET source_price_cents=1499,price_confirmed=true,source_orderable=true,
          sale_status='available',availability='source_on_demand',updated_at=now()
        WHERE id=$1 AND price_override_cents IS NULL`, [id]);
      const migration = 'labrador_owner_retail_prices_2026_11_26';
      const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [migration]);
      if (!done.rows.length) {
        for (const [id, priceCents] of [
          ['rc-labrador-puppy-3kg', 2979], ['rc-labrador-puppy-12kg', 7749],
          ['rc-labrador-adult-3kg', 2809], ['rc-labrador-adult-12kg', 6899],
          ['rc-labrador-sterilised-12kg', 6899], ['rc-labrador-adult5-12kg', 8999],
          ['rc-labrador-adult-wet-140g', 178]
        ]) {
          await client.query(`UPDATE catalog_variants SET price_confirmed=true,updated_at=now()
            WHERE id=$1 AND source_price_cents=$2 AND price_override_cents IS NULL
              AND price_confirmed=false`, [id, priceCents]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [migration]);
      }
    }
    if (items === products) {
      const supplierPhotoMigration = 'atelier_supplier_main_images_2026_11_25';
      const applied = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [supplierPhotoMigration]);
      if (!applied.rows.length) {
        for (const card of catsAtelierProducts) {
          const previous = card.gallery[0].src;
          const current = card.image.src;
          const source = JSON.stringify({ image: card.image, gallery: card.gallery });
          const changed = await client.query(`UPDATE catalog_products SET image_path=$2,
            source=CASE WHEN source->'image'->>'src'=$3
              THEN source || $4::jsonb ELSE source END
            WHERE id=$1 AND image_path=$3`, [card.id, current, previous, source]);
          if (changed.rowCount) await client.query(`UPDATE catalog_variants SET
            image_path=CASE WHEN image_path=$3 THEN $2 ELSE image_path END,
            source=CASE WHEN source->'image'->>'src'=$3
              THEN source || $4::jsonb ELSE source END,updated_at=now()
            WHERE product_id=$1 AND (image_path=$3 OR source->'image'->>'src'=$3)`,
          [card.id, current, previous, source]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [supplierPhotoMigration]);
      }
    }
    if (items === products) {
      const litterPriceMigration = 'approved_litter_retail_prices_2026_11_21';
      const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [litterPriceMigration]);
      if (!done.rows.length) {
        for (const [id, priceCents] of [
          ['cat-litter-yommy-tofu-lavanda-6l-pack', 999],
          ['cat-litter-uniko-tofu-18l-pack', 1999],
          ['cat-litter-yommy-tofu-pl-6l-pack', 999],
          ['cat-litter-sanicat-clumping-unscented-8l-pack', 799]
        ]) {
          await client.query(`UPDATE catalog_variants SET price_confirmed=true,updated_at=now()
            WHERE id=$1 AND source_price_cents=$2 AND price_override_cents IS NULL
              AND price_confirmed=false`, [id, priceCents]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [litterPriceMigration]);
      }
    }
    if (items === products) {
      const litterPhotoMigration = 'litter_exact_photos_and_formats_2026_11_21';
      const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [litterPhotoMigration]);
      if (!done.rows.length) {
        const previousNames = new Map([
          ['cat-litter-yommy-tofu-lavanda-6l', 'Yommy Tofu Lavanda - комкующийся наполнитель 6 л'],
          ['cat-litter-uniko-tofu-18l', 'Uniko Tofu Cat Litter - комкующийся наполнитель 18 л'],
          ['cat-litter-sanicat-clumping-unscented-8l', 'Sanicat Clumping - комкующийся наполнитель без отдушки 8 л']
        ]);
        for (const source of products.filter(product => previousNames.has(product.id))) {
          await client.query(`UPDATE catalog_products SET
            name=$2,description=$3,details=$4::jsonb,image_path=$5,source=$6::jsonb
            WHERE id=$1 AND name=$7 AND image_path IS NULL`,
          [source.id, source.name, source.description, JSON.stringify(source.details),
            imagePath(source.image), JSON.stringify(source), previousNames.get(source.id)]);
          for (const variant of source.variants) {
            await client.query(`UPDATE catalog_variants SET
              label=$2,description=$3,details=$4::jsonb,image_path=$5,source=$6::jsonb,updated_at=now()
              WHERE id=$1 AND image_path IS NULL`,
            [variant.id, variant.label, variant.description, JSON.stringify(variant.details),
              imagePath(variant.image), JSON.stringify(variant)]);
          }
        }
        await client.query(`UPDATE catalog_products SET active=false
          WHERE id='cat-litter-yommy-tofu-pl-6l' AND image_path IS NULL`);
        await client.query(`UPDATE catalog_variants SET active=false,updated_at=now()
          WHERE product_id='cat-litter-yommy-tofu-pl-6l' AND stock_quantity=0`);
        for (const [id, priceCents] of [
          ['cat-litter-yommy-tofu-verde-6l-pack', 999],
          ['cat-litter-uniko-tofu-6l-pack', 999]
        ]) {
          await client.query(`UPDATE catalog_variants SET price_confirmed=true,updated_at=now()
            WHERE id=$1 AND source_price_cents=$2 AND price_override_cents IS NULL
              AND price_confirmed=false`, [id, priceCents]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [litterPhotoMigration]);
      }
    }
    if (items === products) {
      const litterStudioMigration = 'litter_studio_r2_images_2026_11_21';
      const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [litterStudioMigration]);
      if (!done.rows.length) {
        const base = 'https://img.catmandog.es/assets/litter-studio-2026-11-21/';
        for (const [id, file] of [
          ['cat-litter-yommy-tofu-lavanda-6l-pack', 'yommy-tofu-lavanda-6l'],
          ['cat-litter-yommy-tofu-verde-6l-pack', 'yommy-tofu-verde-6l'],
          ['cat-litter-uniko-tofu-6l-pack', 'uniko-tofu-6l'],
          ['cat-litter-uniko-tofu-18l-pack', 'uniko-tofu-18l'],
          ['cat-litter-sanicat-clumping-unscented-8l-pack', 'sanicat-clumping-8l']
        ]) {
          await client.query(`UPDATE catalog_variants SET image_path=$2,updated_at=now()
            WHERE id=$1 AND image_path=$3`,
          [id, `${base}${file}-studio-v1.webp`, `/media/litter-2026-11-21/${file}.webp`]);
        }
        for (const [id, file] of [
          ['cat-litter-yommy-tofu-lavanda-6l', 'yommy-tofu-lavanda-6l'],
          ['cat-litter-uniko-tofu-18l', 'uniko-tofu-18l'],
          ['cat-litter-sanicat-clumping-unscented-8l', 'sanicat-clumping-8l']
        ]) {
          await client.query(`UPDATE catalog_products SET image_path=$2
            WHERE id=$1 AND image_path=$3`,
          [id, `${base}${file}-studio-v1.webp`, `/media/litter-2026-11-21/${file}.webp`]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [litterStudioMigration]);
      }
    }
    if (items === products) {
      const litterStockMigration = 'litter_owner_confirmed_minimum_stock_2026_11_21';
      const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [litterStockMigration]);
      if (!done.rows.length) {
        // The owner confirmed physical stock and two Sanicat bags. Until the
        // invoice quantity is transcribed, expose only one of each other SKU.
        for (const [id, minimum] of [
          ['cat-litter-yommy-tofu-lavanda-6l-pack', 1],
          ['cat-litter-yommy-tofu-verde-6l-pack', 1],
          ['cat-litter-uniko-tofu-6l-pack', 1],
          ['cat-litter-uniko-tofu-18l-pack', 1],
          ['cat-litter-sanicat-clumping-unscented-8l-pack', 2]
        ]) {
          const { rows } = await client.query(`SELECT stock_quantity,reserved_quantity
            FROM catalog_variants WHERE id=$1 FOR UPDATE`, [id]);
          if (!rows.length) throw new Error(`Missing litter stock SKU ${id}`);
          const delta = Math.max(0, minimum - Number(rows[0].stock_quantity || 0));
          if (!delta) continue;
          const changed = await client.query(`UPDATE catalog_variants SET
            stock_quantity=coalesce(stock_quantity,0)+$2,availability='on_hand',updated_at=now()
            WHERE id=$1 RETURNING stock_quantity,reserved_quantity`, [id, delta]);
          await client.query(`INSERT INTO inventory_movements
            (id,variant_id,idempotency_key,reason,delta_on_hand,delta_reserved,
             on_hand_after,reserved_after,note)
            VALUES($1,$2,$3,'adjustment',$4,0,$5,$6,$7)`,
          [randomUUID(), id, `litter_owner_stock_2026_11_21_${id}`, delta,
            changed.rows[0].stock_quantity, changed.rows[0].reserved_quantity,
            'Owner confirmed stock from invoice and package photos; conservative minimum quantity']);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [litterStockMigration]);
      }
    }
    if (items === products) {
      const invoiceReconcileMigration = 'litter_invoice_stock_and_small_uniko_price_2026_11_21';
      const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [invoiceReconcileMigration]);
      if (!done.rows.length) {
        // Retail decision: the owner accepted 10.99 for the 6 L bag after comparing
        // the maker's 8.50 price and another retailer's 12.20 price.
        await client.query(`UPDATE catalog_variants SET
          source_price_cents=1099,price_confirmed=true,
          source=jsonb_set(source,'{price}','10.99'::jsonb,true),updated_at=now()
          WHERE id='cat-litter-uniko-tofu-6l-pack' AND source_price_cents=999
            AND price_override_cents IS NULL`);
        const targets = [
          ['cat-litter-yommy-tofu-lavanda-6l-pack', 2],
          ['cat-litter-yommy-tofu-verde-6l-pack', 2],
          ['cat-litter-uniko-tofu-6l-pack', 1],
          ['cat-litter-uniko-tofu-18l-pack', 2],
          ['cat-litter-sanicat-clumping-unscented-8l-pack', 1]
        ];
        for (const [id, target] of targets) {
          const { rows } = await client.query(`SELECT stock_quantity,reserved_quantity
            FROM catalog_variants WHERE id=$1 FOR UPDATE`, [id]);
          if (!rows.length) throw new Error(`Missing litter stock SKU ${id}`);
          const before = Number(rows[0].stock_quantity || 0);
          const delta = target - before;
          if (!delta) continue;
          if (target < Number(rows[0].reserved_quantity || 0))
            throw new Error(`Reserved litter exceeds invoice count ${id}`);
          const changed = await client.query(`UPDATE catalog_variants SET
            stock_quantity=$2,availability='on_hand',updated_at=now()
            WHERE id=$1 RETURNING stock_quantity,reserved_quantity`, [id, target]);
          await client.query(`INSERT INTO inventory_movements
            (id,variant_id,idempotency_key,reason,delta_on_hand,delta_reserved,
             on_hand_after,reserved_after,note)
            VALUES($1,$2,$3,'adjustment',$4,0,$5,$6,$7)`,
          [randomUUID(), id, `litter_invoice_reconcile_2026_11_21_${id}`, delta,
            changed.rows[0].stock_quantity, changed.rows[0].reserved_quantity,
            'Owner invoice count: four Yommy, two Uniko 18 L, one Uniko 6 L, one Sanicat; Yommy split assumed 2+2']);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [invoiceReconcileMigration]);
      }
    }
    if (items === products) {
      const finalLitterCountMigration = 'litter_invoice_two_each_2026_11_21';
      const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [finalLitterCountMigration]);
      if (!done.rows.length) {
        for (const id of ['cat-litter-uniko-tofu-6l-pack',
          'cat-litter-sanicat-clumping-unscented-8l-pack']) {
          const { rows } = await client.query(`SELECT stock_quantity,reserved_quantity
            FROM catalog_variants WHERE id=$1 FOR UPDATE`, [id]);
          if (!rows.length) throw new Error(`Missing litter stock SKU ${id}`);
          const delta = Math.max(0, 2 - Number(rows[0].stock_quantity || 0));
          if (!delta) continue;
          const changed = await client.query(`UPDATE catalog_variants SET
            stock_quantity=coalesce(stock_quantity,0)+$2,availability='on_hand',updated_at=now()
            WHERE id=$1 RETURNING stock_quantity,reserved_quantity`, [id, delta]);
          await client.query(`INSERT INTO inventory_movements
            (id,variant_id,idempotency_key,reason,delta_on_hand,delta_reserved,
             on_hand_after,reserved_after,note)
            VALUES($1,$2,$3,'adjustment',$4,0,$5,$6,$7)`,
          [randomUUID(), id, `litter_two_each_2026_11_21_${id}`, delta,
            changed.rows[0].stock_quantity, changed.rows[0].reserved_quantity,
            'Owner corrected invoice count: two units of each of the five litter variants']);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [finalLitterCountMigration]);
      }
    }
    if (items === products) await publishYaguToys(client);
    if (items === products) {
      await publishMarketProducts(client);
      await publishMarketOrganicCopy(client);
      await publishAngelpetBags(client);
      await publishDecemberProducts(client);
    }
    if (items === products) {
      const localMigration = await client.query("SELECT name FROM catalog_migrations WHERE name='local_only_products_archived'");
      if (!localMigration.rows.length) {
        await client.query('UPDATE catalog_products SET active=false WHERE id = ANY($1::text[])',
          [products.filter(product => product.gift || product.catalogHidden).map(product => product.id)]);
        await client.query("INSERT INTO catalog_migrations(name) VALUES('local_only_products_archived')");
      }
      const editorMigration = await client.query("SELECT name FROM catalog_migrations WHERE name='product_editor_fields_backfilled'");
      if (!editorMigration.rows.length) {
        await client.query(`UPDATE catalog_products SET description=coalesce(source->>'description',''),
          details=CASE WHEN jsonb_typeof(source->'details')='array' THEN source->'details' ELSE '[]'::jsonb END,
          food_type=nullif(source->>'foodType','')`);
        await client.query("INSERT INTO catalog_migrations(name) VALUES('product_editor_fields_backfilled')");
      }
      const variantMigration = await client.query("SELECT name FROM catalog_migrations WHERE name='variant_editor_fields_backfilled'");
      if (!variantMigration.rows.length) {
        await client.query(`UPDATE catalog_variants v SET description=coalesce(v.source->>'description',p.description),
          details=CASE WHEN jsonb_typeof(v.source->'details')='array' THEN v.source->'details'
            ELSE p.details END,
          image_path=CASE WHEN jsonb_typeof(v.source->'image')='string' AND
            v.source->>'image' IS DISTINCT FROM p.image_path THEN v.source->>'image'
            WHEN jsonb_typeof(v.source->'image')='object' AND
            v.source->'image'->>'src' IS DISTINCT FROM p.image_path
            THEN v.source->'image'->>'src' ELSE NULL END
          FROM catalog_products p WHERE p.id=v.product_id`);
        await client.query("INSERT INTO catalog_migrations(name) VALUES('variant_editor_fields_backfilled')");
      }
      const atelierCopyMigration = 'cats_atelier_editorial_copy_2026_11_21';
      const atelierCopyDone = await client.query(
        'SELECT 1 FROM catalog_migrations WHERE name=$1', [atelierCopyMigration]);
      if (!atelierCopyDone.rowCount && !atelierCopyDone.rows.length) {
        for (const product of products.filter(item => item.brand === 'Cat’s Atelier')) {
          const legacy = catsAtelierLegacyCopy.get(product.id);
          if (!legacy) continue;
          // Replace only the exact earlier generated copy. Owner edits win.
          const updated = await client.query(`UPDATE catalog_products SET
            name=$2,description=$3,
            source=coalesce(source,'{}'::jsonb)||jsonb_build_object('name',$2::text,'description',$3::text)
            WHERE id=$1 AND name=$4 AND description=$5 RETURNING id`,
          [product.id, product.name, product.description, legacy.name, legacy.description]);
          if (!updated.rowCount && !updated.rows.length) continue;
          await client.query(`UPDATE catalog_variants SET description=$2,
            source=coalesce(source,'{}'::jsonb)||jsonb_build_object('name',$3::text,'description',$2::text),
            updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [product.id, product.description, product.name, legacy.description]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [atelierCopyMigration]);
      }
      const migration = await client.query("SELECT name FROM catalog_migrations WHERE name='retired_products_archived'");
      if (!migration.rows.length) {
        await client.query('UPDATE catalog_products SET active=false WHERE id = ANY($1::text[])',
          [[...retiredProductIds]]);
        await client.query("INSERT INTO catalog_migrations(name) VALUES('retired_products_archived')");
      }
      const treatsArchive = 'archive_unmatched_treats_20261217';
      const archive = await client.query('INSERT INTO catalog_migrations(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING name', [treatsArchive]);
      if (archive.rows.length)
        await client.query('UPDATE catalog_products SET active=false WHERE id=ANY($1::text[])', [archivedTreatIds]);
      const retiredBandanasMigration = 'retire_bandanas_2026_11_29';
      const retiredBandanas = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [retiredBandanasMigration]);
      if (!retiredBandanas.rows.length) {
        await client.query('UPDATE catalog_products SET active=false WHERE id=ANY($1::text[])',
          [['halloween-bandana', 'birthday-bandana']]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [retiredBandanasMigration]);
      }
      const retiredGiftsMigration = 'retire_demo_gifts_and_elf_hat_2026_12_07';
      const retiredGifts = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [retiredGiftsMigration]);
      if (!retiredGifts.rows.length) {
        await client.query('UPDATE catalog_products SET active=false WHERE id=ANY($1::text[])', [retiredGiftConceptIds]);
        await client.query('UPDATE catalog_variants SET active=false WHERE product_id=ANY($1::text[])', [retiredGiftConceptIds]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [retiredGiftsMigration]);
      }
      const veterinaryRetirement = 'retire_unavailable_royal_canin_vet_2026_11_29';
      const veterinaryRetirementDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [veterinaryRetirement]);
      if (!veterinaryRetirementDone.rows.length) {
        await client.query('UPDATE catalog_products SET active=false WHERE id=ANY($1::text[])',
          [retiredRoyalCaninVeterinaryIds]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [veterinaryRetirement]);
      }
      await publishSelectedLaunchImages(client);
      // Publish the three exact formats requested after confirmed customer demand.
      // Store retail and purchase amounts in different columns. The veterinary
      // item has no purchase offer; the ACANA 11.4 kg benchmark is below
      // undiscounted landed cost and is corrected by a later migration.
      const demandMigration = 'confirmed_demand_formats_2026_11_08';
      const demandDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [demandMigration]);
      if (!demandDone.rowCount) {
        for (const [id, retailCents, purchaseCents, saleStatus, availability] of [
          ['royal-canin-chihuahua-adult-3kg', 2969, 2055, 'available', 'source_on_demand'],
          ['royal-canin-gastrointestinal-kitten-dry-2kg', 3669, null, 'unavailable', 'unavailable'],
          ['acana-grass-fed-lamb-11-4kg', 8949, 8122, 'unavailable', 'pending']
        ]) {
          await client.query(`UPDATE catalog_variants SET
            price_override_cents=coalesce(price_override_cents,$2),
            purchase_price_cents=coalesce(purchase_price_cents,$3),
            price_confirmed=true,sale_status=$4,availability=$5,
            tax_rate_bps=coalesce(tax_rate_bps,1000),updated_at=now()
            WHERE id=$1`, [id, retailCents, purchaseCents, saleStatus, availability]);
        }
        await client.query(`UPDATE catalog_products SET
          image_path='/media/confirmed-demand-2026-11-08/acana-grass-fed-lamb-11-4kg.webp',
          description=CASE WHEN description='' THEN
            'Сухой корм ACANA Grass-Fed Lamb с ягнёнком для собак' ELSE description END,
          source=source||jsonb_build_object('defaultVariantId','acana-grass-fed-lamb-11-4kg')
          WHERE id='cmd-source-0f4a3ef9889b8ff3'`);
        await client.query(`UPDATE catalog_variants SET display_priority=1
          WHERE id='acana-grass-fed-lamb-11-4kg'`);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [demandMigration]);
      }
      // The supplier catalogs may already have been imported before these
      // storefront variants existed. Match only the exact supplier article.
      for (const [variantId, brand, article] of [
        ['royal-canin-chihuahua-adult-3kg', 'Royal Canin', '2210400'],
        ['acana-grass-fed-lamb-11-4kg', 'ACANA', 'ACS203']
      ]) {
        await client.query(`INSERT INTO supplier_catalog_matches
          (item_id,source_id,variant_id,match_method)
          SELECT i.id,i.source_id,$1,'catalog'
          FROM supplier_catalog_items i JOIN supplier_catalog_sources s ON s.id=i.source_id
          WHERE s.brand=$2 AND i.article=$3
          ORDER BY s.price_date DESC,s.imported_at DESC LIMIT 1
          ON CONFLICT DO NOTHING`, [variantId, brand, article]);
      }
      // The 11 exact package sizes from the revised paid and bonus baskets.
      // Keep the B2B tariff (ex IVA) separate from the customer retail price.
      const selectedFormatsMigration = 'acana_orijen_selected_formats_2026_11_09';
      const selectedFormatsDone = await client.query(
        'SELECT 1 FROM catalog_migrations WHERE name=$1', [selectedFormatsMigration]);
      if (!selectedFormatsDone.rowCount) {
        for (const item of selectedAcanaOrijenFormats) {
          await client.query(`UPDATE catalog_products SET active=true WHERE id=$1`, [item.productId]);
          await client.query(`UPDATE catalog_variants SET
            source_price_cents=CASE WHEN price_override_cents IS NULL
              THEN $2 ELSE source_price_cents END,
            purchase_price_cents=coalesce(purchase_price_cents,$3),
            tax_rate_bps=coalesce(tax_rate_bps,1000),
            image_path=$4,
            source_orderable=true,availability='source_on_demand',sale_status='available',
            display_priority=greatest(display_priority,1),updated_at=now()
            WHERE id=$1`, [item.id, Math.round(item.retail * 100),
            Math.round(item.tariff * 100),
            `/media/acana-orijen-selected-2026-11-09/${item.image}`]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)',
          [selectedFormatsMigration]);
      }
      // An earlier catalogue load wrote a uniform 20% markup as confirmed
      // overrides. Replace only those exact formula values with the researched
      // retail price; preserve any distinct owner-edited amount.
      const retailReconcileMigration = 'selected_retail_reconcile_2026_11_09';
      const retailReconcileDone = await client.query(
        'SELECT 1 FROM catalog_migrations WHERE name=$1', [retailReconcileMigration]);
      if (!retailReconcileDone.rowCount) {
        const previousAutoCents = new Map([
          ['acana-adult-dog-11-4kg', 8484],
          ['acana-puppy-11-4kg', 8488],
          ['acana-dog-red-meat-11-4kg', 8220],
          ['acana-light-fit-6kg', 5095],
          ['dog-orijen-original-11-4kg', 10847],
          ['acana-classics-red-meat-9-7kg', 6955],
          ['acana-classics-wild-coast-9-7kg', 7132],
          ['acana-puppy-small-breed-6kg', 5095],
          ['acana-wild-prairie-6kg', 5979],
          ['orijen-regional-red-6kg', 8708],
          ['acana-senior-6kg', 5095]
        ]);
        for (const item of selectedAcanaOrijenFormats) {
          await client.query(`UPDATE catalog_variants SET
            source_price_cents=$2,price_override_cents=NULL,
            price_confirmed=false,updated_at=now()
            WHERE id=$1 AND price_override_cents=$3`,
          [item.id, Math.round(item.retail * 100), previousAutoCents.get(item.id)]);
        }
        await client.query(`UPDATE catalog_variants SET
          source_price_cents=9299,price_override_cents=NULL,
          price_confirmed=false,source_orderable=true,
          availability='source_on_demand',sale_status='available',updated_at=now()
          WHERE id='acana-grass-fed-lamb-11-4kg'
            AND price_override_cents=10858`);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)',
          [retailReconcileMigration]);
      }
      await client.query(`UPDATE catalog_products SET
        image_path='/media/acana-orijen-selected-2026-11-09/orijen-original-dog-11-4kg.webp',
        source=jsonb_set(source,'{defaultVariantId}',to_jsonb($1::text),true)
        WHERE id='dog-orijen-original'
          AND (source->>'defaultVariantId') IS DISTINCT FROM $1`,
      ['dog-orijen-original-11-4kg']);
      // Supplier sheets may be imported after the storefront catalogue.
      // Recheck exact articles on every import so those later sources link too.
      for (const item of selectedAcanaOrijenFormats) {
        await client.query(`INSERT INTO supplier_catalog_matches
          (item_id,source_id,variant_id,match_method)
          SELECT i.id,i.source_id,$1,'catalog'
          FROM supplier_catalog_items i JOIN supplier_catalog_sources s ON s.id=i.source_id
          WHERE lower(s.brand)=lower($2) AND i.article=$3 AND i.shop_price_cents>0
          ORDER BY s.price_date DESC,s.imported_at DESC LIMIT 1
          ON CONFLICT DO NOTHING`, [item.id, item.brand, item.article]);
      }
      // This demand SKU was blocked because its old 89.49 EUR retail benchmark
      // was below the 90.48 EUR undiscounted landed purchase cost. Publish it at
      // a documented cost floor while preserving the supplier tariff separately.
      const lambFloorMigration = 'acana_lamb_cost_floor_2026_11_09';
      const lambFloorDone = await client.query(
        'SELECT 1 FROM catalog_migrations WHERE name=$1', [lambFloorMigration]);
      if (!lambFloorDone.rowCount) {
        await client.query(`UPDATE catalog_variants SET
          source_price_cents=9299,price_override_cents=NULL,price_confirmed=false,
          purchase_price_cents=coalesce(purchase_price_cents,8122),
          tax_rate_bps=coalesce(tax_rate_bps,1000),
          source_orderable=true,availability='source_on_demand',sale_status='available',updated_at=now()
          WHERE id='acana-grass-fed-lamb-11-4kg'
            AND (price_override_cents IS NULL OR price_override_cents IN (8949,10858))`);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)',
          [lambFloorMigration]);
      }
      const gastroFallbackMigration = 'gastro_kitten_retail_fallback_2026_11_09';
      const gastroFallbackDone = await client.query(
        'SELECT 1 FROM catalog_migrations WHERE name=$1', [gastroFallbackMigration]);
      if (!gastroFallbackDone.rowCount) {
        const gastro = products.find(product =>
          product.id === 'royal-canin-gastrointestinal-kitten-dry')?.variants?.[0];
        if (gastro) {
          await client.query(`UPDATE catalog_variants SET
            source_price_cents=3669,
            price_override_cents=CASE WHEN price_override_cents=3669
              THEN NULL ELSE price_override_cents END,
            source_orderable=true,availability='source_on_demand',
            sale_status='available',source=source||$2::jsonb,updated_at=now()
            WHERE id=$1 AND (price_override_cents IS NULL OR price_override_cents=3669)`,
          [gastro.id, JSON.stringify(gastro)]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)',
          [gastroFallbackMigration]);
      }
      const salePolicyMigration = await client.query("SELECT name FROM catalog_migrations WHERE name='initial_brand_sale_status_2026_11_06'");
      if (!salePolicyMigration.rows.length) {
        await client.query(`UPDATE catalog_variants v SET sale_status=CASE
          WHEN lower(p.brand) IN ('heybo pet','heiba pet','heybopet') THEN 'preorder'
          WHEN lower(p.brand) IN ('advance','hill’s','hill''s') THEN 'unavailable'
          ELSE 'available' END,updated_at=now()
          FROM catalog_products p WHERE p.id=v.product_id AND p.active=true AND v.active=true`);
        await client.query("INSERT INTO catalog_migrations(name) VALUES('initial_brand_sale_status_2026_11_06')");
      }
      const foodRelease = await client.query(
        'INSERT INTO catalog_migrations(name) VALUES($1) ON CONFLICT DO NOTHING RETURNING name',
        ['maxi_advance_owner_prices_2026_12_27']);
      if (foodRelease.rowCount) {
        for (const [id, decision] of decemberFoodPrices) {
          await client.query(`UPDATE catalog_variants SET price_confirmed=true, sale_status='available', updated_at=now()
            WHERE id=$1 AND source_price_cents=$2 AND price_override_cents IS NULL AND price_confirmed=false`,
          [id, decision.priceCents]);
        }
      }
      const acanaWetUnavailableMigration = 'acana_wet_unavailable_2026_11_19';
      const acanaWetUnavailableDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [acanaWetUnavailableMigration]);
      if (!acanaWetUnavailableDone.rows.length) {
        // The owner confirmed that the current distributor cannot supply these
        // six wet-food SKUs. Preserve any physical stock and the retail price.
        await client.query(`UPDATE catalog_variants SET sale_status='unavailable',
          source_orderable=false,availability='unavailable',updated_at=now()
          WHERE product_id = ANY($1::text[]) AND coalesce(stock_quantity,0)=0`, [[
          'acana-wet-kitten', 'acana-wet-chicken', 'acana-wet-tuna',
          'acana-wet-lamb', 'acana-wet-salmon', 'acana-wet-beef'
        ]]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)',
          [acanaWetUnavailableMigration]);
      }
      const unpricedRequestMigration = 'unpriced_customer_request_2026_11_10';
      const dogActivityMigration = 'yagu_dog_activity_availability_2026_11_16';
      const dogActivityDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [dogActivityMigration]);
      if (!dogActivityDone.rows.length) {
        await client.query(`UPDATE catalog_variants SET sale_status='unavailable',
          source_orderable=false,availability='unavailable',updated_at=now()
          WHERE id = ANY($1::text[])`, [[
          'yagu-7500016-activity', 'yagu-7575324-activity', 'yagu-7517008-activity'
        ]]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [dogActivityMigration]);
      }
      const dogActivityPriceMigration = 'yagu_dog_activity_market_prices_2026_11_16';
      const dogActivityPriceDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [dogActivityPriceMigration]);
      if (!dogActivityPriceDone.rows.length) {
        for (const [id, previousCents, retailCents] of [
          ['yagu-7514503-activity', 793, 500],
          ['yagu-7500016-activity', 1452, 675],
          ['yagu-7575324-activity', 1699, 1399],
          ['yagu-7517008-activity', 1599, 1339]
        ]) {
          const source = products.find(product => product.id === id)?.variants?.[0];
          await client.query(`UPDATE catalog_variants SET source_price_cents=$3,
            source=source||$4::jsonb,updated_at=now()
            WHERE id=$1 AND source_price_cents=$2 AND price_override_cents IS NULL
              AND price_confirmed=false`,
          [id, previousCents, retailCents, JSON.stringify(source)]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [dogActivityPriceMigration]);
      }
      const unpricedRequestDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [unpricedRequestMigration]);
      if (!unpricedRequestDone.rows.length) {
        await client.query(`UPDATE catalog_variants SET sale_status='unavailable',updated_at=now()
          WHERE id = ANY($1::text[]) AND price_confirmed=false`, [[
          'heybopet-hbzh-icb-19', 'heybopet-hbzh-icb-24',
          'birthday-bandana', 'halloween-bandana'
        ]]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [unpricedRequestMigration]);
      }
      const editorialMigration = 'verified_product_copy_2026_11_10';
      const editorialDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [editorialMigration]);
      if (!editorialDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialContent)) {
          await client.query(`UPDATE catalog_products SET
            description=CASE WHEN btrim(description)='' THEN $2 ELSE description END,
            details=CASE WHEN details='[]'::jsonb THEN $3::jsonb ELSE details END
            WHERE id=$1 AND (btrim(description)='' OR details='[]'::jsonb)`,
          [productId, copy.description, JSON.stringify(copy.details)]);
          await client.query(`UPDATE catalog_variants SET
            description=CASE WHEN btrim(description)='' THEN $2 ELSE description END,
            details=CASE WHEN details='[]'::jsonb THEN $3::jsonb ELSE details END,
            updated_at=now()
            WHERE product_id=$1 AND (btrim(description)='' OR details='[]'::jsonb)`,
          [productId, copy.description, JSON.stringify(copy.details)]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [editorialMigration]);
      }
      const boilerplateMigration = 'remove_customer_copy_boilerplate_2026_11_10';
      const boilerplateDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [boilerplateMigration]);
      if (!boilerplateDone.rows.length) {
        const cleanDetails = table => `UPDATE ${table} AS entry SET details=(
          SELECT coalesce(jsonb_agg(to_jsonb(item.value) ORDER BY item.ordinality),'[]'::jsonb)
          FROM jsonb_array_elements_text(entry.details) WITH ORDINALITY AS item(value,ordinality)
          WHERE item.value !~* '^(Норму кормления|Свежая вода|Фасовку выберите перед добавлением в корзину|Используйте по инструкции на упаковке производителя)'
            AND item.value !~* '^(Сухой|Влажный) корм( для кошек)?$'
            AND item.value !~* '^(Сухой )?полнорационный (сухой )?корм$'
        ) WHERE EXISTS (SELECT 1 FROM jsonb_array_elements_text(entry.details) AS item(value)
          WHERE item.value ~* '^(Норму кормления|Свежая вода|Фасовку выберите перед добавлением в корзину|Используйте по инструкции на упаковке производителя)'
            OR item.value ~* '^(Сухой|Влажный) корм( для кошек)?$'
            OR item.value ~* '^(Сухой )?полнорационный (сухой )?корм$')`;
        await client.query(cleanDetails('catalog_products'));
        await client.query(cleanDetails('catalog_variants'));
        for (const [productId, copy] of Object.entries(catalogEditorialContent)) {
          await client.query(`UPDATE catalog_variants v SET
            description=CASE WHEN v.description='Сухой корм '||p.name||' для собак'
              THEN $2 ELSE v.description END,
            details=CASE WHEN v.details='[]'::jsonb THEN $3::jsonb ELSE v.details END,
            updated_at=now()
            FROM catalog_products p WHERE p.id=v.product_id AND p.id=$1
              AND (v.description='Сухой корм '||p.name||' для собак'
                OR v.details='[]'::jsonb)`,
          [productId, copy.description, JSON.stringify(copy.details)]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [boilerplateMigration]);
      }
      const restoreAccessoryImages = 'restore_accessory_sprite_images_2026_11_12';
      const restoredAccessoryImages = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [restoreAccessoryImages]);
      if (!restoredAccessoryImages.rows.length) {
        const ids = ['birthday-bandana', 'halloween-bandana'];
        // A blank path keeps the existing studio sprite image from data.js.
        // Only undo the old placeholder; never replace a later product photo.
        await client.query(`UPDATE catalog_products SET image_path=NULL
          WHERE id=ANY($1::text[]) AND image_path='/media/catalog/photo-pending.svg'`, [ids]);
        await client.query(`UPDATE catalog_variants SET image_path=NULL,updated_at=now()
          WHERE id=ANY($1::text[]) AND image_path='/media/catalog/photo-pending.svg'`, [ids]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [restoreAccessoryImages]);
      }
      const leonardoCopyMigration = 'leonardo_poultry_verified_copy_2026_11_10';
      const leonardoCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [leonardoCopyMigration]);
      if (!leonardoCopyDone.rows.length) {
        const copy = catalogEditorialContent['leonardo-poultry'];
        const oldDescription = 'Беззерновой сухой корм с птицей для взрослых кошек Амарант заменяет злаки в повседневной рецептуре';
        await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
          WHERE id=$1 AND description=$4`,
        ['leonardo-poultry', copy.description, JSON.stringify(copy.details), oldDescription]);
        await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
          WHERE product_id=$1 AND description=$4`,
        ['leonardo-poultry', copy.description, JSON.stringify(copy.details), oldDescription]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [leonardoCopyMigration]);
      }
      const catCopyMigration = 'verified_cat_recipe_copy_2026_11_10';
      const catCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [catCopyMigration]);
      if (!catCopyDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialCats)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND (description=$4 OR btrim(description)='')`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [catCopyMigration]);
      }
      const dogCopyMigration = 'verified_dog_recipe_copy_2026_11_10';
      const dogCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [dogCopyMigration]);
      if (!dogCopyDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialDogs)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND (description=$4 OR btrim(description)='')`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [dogCopyMigration]);
      }
      const royalCaninCopyMigration = 'verified_royal_canin_cat_copy_2026_11_11';
      const royalCaninCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [royalCaninCopyMigration]);
      if (!royalCaninCopyDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialRoyalCanin)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND (description=$4 OR btrim(description)='')`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [royalCaninCopyMigration]);
      }
      const leonardoBatchMigration = 'verified_leonardo_cat_copy_2026_11_11';
      const leonardoBatchDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [leonardoBatchMigration]);
      if (!leonardoBatchDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialLeonardo)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND (description=$4 OR btrim(description)='')`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [leonardoBatchMigration]);
      }
      const openAuditMigration = 'verified_open_product_copy_2026_11_25';
      const openAuditDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [openAuditMigration]);
      if (!openAuditDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialOpenAudit)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [openAuditMigration]);
      }
      const royalCaninNextMigration = 'royal_canin_next_copy_2026_11_25';
      const royalCaninNextDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [royalCaninNextMigration]);
      if (!royalCaninNextDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialRoyalCaninNext)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [royalCaninNextMigration]);
      }
      const royalCaninWave3Migration = 'royal_canin_wave3_copy_2026_11_25';
      const royalCaninWave3Done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [royalCaninWave3Migration]);
      if (!royalCaninWave3Done.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialRoyalCaninWave3)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [royalCaninWave3Migration]);
      }
      const leonardoWave4Migration = 'leonardo_wave4_copy_2026_11_25';
      const leonardoWave4Done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [leonardoWave4Migration]);
      if (!leonardoWave4Done.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialLeonardoWave4)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [leonardoWave4Migration]);
      }
      const leonardoCorrectionMigration = 'leonardo_exact_recipe_names_2026_11_25';
      const leonardoCorrectionDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [leonardoCorrectionMigration]);
      if (!leonardoCorrectionDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialLeonardoCorrections)) {
          // Guard both name and old copy so an owner's later edit cannot be overwritten.
          const changed = await client.query(`UPDATE catalog_products SET name=$2,description=$3,
            details=$4::jsonb,source=source||jsonb_build_object('name',$2::text,'description',$3::text)
            WHERE id=$1 AND name=$5 AND description=$6 RETURNING id`,
          [productId, copy.name, copy.description, JSON.stringify(copy.details),
            copy.previousName, copy.previousDescription]);
          if (changed.rowCount) {
            await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
              WHERE product_id=$1 AND description=$4`,
            [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [leonardoCorrectionMigration]);
      }
      const leonardoWave5Migration = 'leonardo_wave5_copy_2026_11_25';
      const leonardoWave5Done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [leonardoWave5Migration]);
      if (!leonardoWave5Done.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialLeonardoWave5)) {
          const changed = copy.name
            ? await client.query(`UPDATE catalog_products SET name=$2,description=$3,
                details=$4::jsonb,source=source||jsonb_build_object('name',$2::text,'description',$3::text)
                WHERE id=$1 AND name=$5 AND description=$6 RETURNING id`,
              [productId, copy.name, copy.description, JSON.stringify(copy.details),
                copy.previousName, copy.previousDescription])
            : await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
                WHERE id=$1 AND description=$4 RETURNING id`,
              [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          if (changed.rowCount) {
            await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
              WHERE product_id=$1 AND description=$4`,
            [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [leonardoWave5Migration]);
      }
      const wave6Migration = 'verified_leonardo_inaba_copy_2026_11_25';
      const wave6Done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [wave6Migration]);
      if (!wave6Done.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialWave6)) {
          const changed = copy.name
            ? await client.query(`UPDATE catalog_products SET name=$2,description=$3,
                details=$4::jsonb,source=source||jsonb_build_object('name',$2::text,'description',$3::text)
                WHERE id=$1 AND name=$5 AND description=$6 RETURNING id`,
              [productId, copy.name, copy.description, JSON.stringify(copy.details),
                copy.previousName, copy.previousDescription])
            : await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
                WHERE id=$1 AND description=$4 RETURNING id`,
              [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          if (changed.rowCount) {
            await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
              WHERE product_id=$1 AND description=$4`,
            [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [wave6Migration]);
      }
      const wave7Migration = 'verified_cat_treat_litter_copy_2026_11_25';
      const wave7Done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [wave7Migration]);
      if (!wave7Done.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialWave7)) {
          const changed = await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
              WHERE id=$1 AND description=$4 RETURNING id`,
            [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          if (changed.rowCount) {
            await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
                WHERE product_id=$1 AND description=$4`,
              [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [wave7Migration]);
      }
      const churuMixedFormatsCopy = 'churu_mixed_formats_copy_2026_11_25';
      const churuMixedFormatsCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [churuMixedFormatsCopy]);
      if (!churuMixedFormatsCopyDone.rows.length) {
        const productId = 'cmd-source-694e05cdc1b2582c';
        const copy = catalogEditorialContent[productId];
        const previousDescription = 'Churu Variedades Salmón y Pollo - набор кремовых лакомств для кошек со вкусами лосося и курицы. В коробке 20 тюбиков по 14 г, которые можно давать отдельно или добавлять к корму.';
        await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
          WHERE id=$1 AND description=$4`,
        [productId, copy.description, JSON.stringify(copy.details), previousDescription]);
        await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
          WHERE product_id=$1 AND description=$4`,
        [productId, copy.description, JSON.stringify(copy.details), previousDescription]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [churuMixedFormatsCopy]);
      }
      const churuLooseSaleMigration = 'churu_loose_sale_enabled_2026_11_25';
      const churuLooseSaleDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [churuLooseSaleMigration]);
      if (!churuLooseSaleDone.rows.length) {
        for (const product of products.filter(item => item.brand === 'Churu')) {
          for (const variant of product.variants || []) {
            if (variant.retailFormat?.kind !== 'stick') continue;
            await client.query(`UPDATE catalog_variants SET source_orderable=true,
              availability=CASE WHEN availability='unavailable' THEN 'source_on_demand' ELSE availability END,
              sale_status=CASE WHEN sale_status='unavailable' THEN 'available' ELSE sale_status END,
              updated_at=now() WHERE id=$1 AND product_id=$2`, [variant.id, product.id]);
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [churuLooseSaleMigration]);
      }
      const leonardoImageAltMigration = 'leonardo_recipe_image_alt_2026_11_25';
      const leonardoImageAltDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [leonardoImageAltMigration]);
      if (!leonardoImageAltDone.rows.length) {
        const corrected = { ...catalogEditorialLeonardoWave5, ...catalogEditorialWave6 };
        for (const [productId, copy] of Object.entries(corrected)) {
          if (!copy.name) continue;
          await client.query(`UPDATE catalog_products
              SET source=jsonb_set(source,'{image,alt}',to_jsonb($3::text),true)
              WHERE id=$1 AND name=$2 AND source #>> '{image,alt}'=$4`,
          [productId, copy.name, copy.name, copy.previousName]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [leonardoImageAltMigration]);
      }
      const heldCopyMigration = 'verified_legacy_recipe_copy_2026_11_12';
      const heldCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [heldCopyMigration]);
      if (!heldCopyDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialHeld)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND (description=$4 OR btrim(description)='')`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [heldCopyMigration]);
      }
      const churuDogCopyMigration = 'verified_churu_dog_copy_2026_11_12';
      const churuDogCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [churuDogCopyMigration]);
      if (!churuDogCopyDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialChuruDog)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [churuDogCopyMigration]);
      }
      // Older catalog rows used copy from the first Churu DOG import. Match those
      // exact strings so a later editorial edit by the owner is never overwritten.
      const churuDogLegacyCopyMigration = 'verified_churu_dog_legacy_copy_2026_11_12';
      const churuDogLegacyCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [churuDogLegacyCopyMigration]);
      if (!churuDogLegacyCopyDone.rows.length) {
        const legacyDescriptions = {
          'churu-dog-tuna-pack4': 'Кремовое лакомство для собак, вкус курица с тунцом. В пачке 4 тюбика × 14 г',
          'churu-dog-tuna-pack8': 'Кремовое лакомство для собак, вкус курица с тунцом. В пачке 8 тюбиков × 20 г',
          'churu-dog-tuna-bites': 'Мягкие кусочки с кремовой начинкой, вкус курица с тунцом. В пачке 8 порций по 12 г',
          'churu-dog-salmon-pack4': 'Кремовое лакомство для собак, вкус курица с лососем. В пачке 4 тюбика × 14 г',
          'churu-dog-salmon-pack8': 'Кремовое лакомство для собак, вкус курица с лососем. В пачке 8 тюбиков × 20 г',
          'churu-dog-salmon-bites': 'Мягкие кусочки с кремовой начинкой, вкус курица с лососем. В пачке 8 порций по 12 г',
          'churu-dog-cheese-pack4': 'Кремовое лакомство для собак, вкус курица с сыром. В пачке 4 тюбика × 14 г',
          'churu-dog-cheese-pack8': 'Кремовое лакомство для собак, вкус курица с сыром. В пачке 8 тюбиков × 20 г',
          'churu-dog-cheese-bites': 'Мягкие кусочки с кремовой начинкой, вкус курица с сыром. В пачке 8 порций по 12 г',
          'churu-dog-chicken-pack8': 'Кремовое лакомство для собак, вкус курица. В пачке 8 тюбиков × 20 г',
          'churu-dog-chicken-bites': 'Мягкие кусочки с кремовой начинкой, вкус курица. В пачке 8 порций по 12 г'
        };
        for (const [productId, legacyDescription] of Object.entries(legacyDescriptions)) {
          const copy = catalogEditorialChuruDog[productId];
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), legacyDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), legacyDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [churuDogLegacyCopyMigration]);
      }
      const acanaWetCopyMigration = 'verified_acana_wet_copy_2026_11_12';
      const acanaWetCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [acanaWetCopyMigration]);
      if (!acanaWetCopyDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialAcanaWet)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [acanaWetCopyMigration]);
      }
      const churuCatCopyMigration = 'verified_churu_cat_copy_2026_11_12';
      const churuCatCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [churuCatCopyMigration]);
      if (!churuCatCopyDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialChuruCat)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [churuCatCopyMigration]);
      }
      const nextCopyMigration = 'verified_next_30_copy_2026_11_17';
      const nextCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [nextCopyMigration]);
      if (!nextCopyDone.rows.length) {
        for (const [productId, copy] of Object.entries(catalogEditorialNext)) {
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`,
          [productId, copy.description, JSON.stringify(copy.details), copy.previousDescription]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [nextCopyMigration]);
      }
      // Owner-approved retail prices for Persian Kitten remain separate from B2B quotes.
      const persianKittenMigration = 'persian_kitten_owner_prices_2026_11_25';
      const persianKittenDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [persianKittenMigration]);
      if (!persianKittenDone.rowCount) {
        for (const [id, priceCents] of [
          ['rc-persian-kitten-400g', 799],
          ['rc-persian-kitten-2kg', 3199],
          ['rc-persian-kitten-4kg', 5999]
        ]) {
          await client.query(`UPDATE catalog_variants SET
            price_override_cents=$2,price_confirmed=true,
            sale_status='available',availability='source_on_demand',
            updated_at=now() WHERE id=$1`, [id, priceCents]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [persianKittenMigration]);
      }
      const royalCaninOrderMigration = 'royal_canin_order_prices_2026_11_25';
      const royalCaninOrderDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [royalCaninOrderMigration]);
      if (!royalCaninOrderDone.rowCount) {
        for (const [id, priceCents] of [
          ['rc-sphynx-adult-2kg', 3299],
          ['rc-kitten-jelly-85g', 149]
        ]) {
          await client.query(`UPDATE catalog_variants SET
            price_override_cents=$2,price_confirmed=true,
            sale_status='available',availability='source_on_demand',
            updated_at=now() WHERE id=$1`, [id, priceCents]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [royalCaninOrderMigration]);
      }
      // The owner set a retail price for this model; its two color variants remain
      // unavailable for checkout until Tina confirms which colors she can supply.
      await client.query(`UPDATE catalog_variants SET price_override_cents=5490,
        price_confirmed=true WHERE id = ANY($1::text[])
          AND price_override_cents IS NULL AND price_confirmed=false`,
      [['heybopet-hb-pwfs-s30s-black','heybopet-hb-pwfs-s30s-white']]);
      // PWF is sold as one box of three filters. The supplier MOQ is 20 boxes,
      // so keep checkout unavailable until the first batch is actually received.
      await client.query(`UPDATE catalog_variants SET
        price_override_cents=699,price_confirmed=true,
        purchase_price_cents=coalesce(purchase_price_cents,460),updated_at=now()
        WHERE id='heybopet-pwf-filters-3-box'
          AND price_override_cents IS NULL AND price_confirmed=false`);
      // Tina's updated proforma confirms a first batch of 20 fountains and 20
      // filter boxes. They can be ordered by customers, but stock stays at zero
      // until the shipment is received and recorded.
      const heyboFirstBatchMigration = 'heybopet_first_batch_orderable_2026_11_12';
      const heyboFirstBatchDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [heyboFirstBatchMigration]);
      if (!heyboFirstBatchDone.rows.length) {
        await client.query(`UPDATE catalog_variants SET
          sale_status='available',source_orderable=true,
          availability='source_on_demand',updated_at=now()
          WHERE id = ANY($1::text[]) AND sale_status='preorder'`,
        [['heybopet-hb-pwfs-s30s-black','heybopet-hb-pwfs-s30s-white',
          'heybopet-pwf-filters-3-box']]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)',
          [heyboFirstBatchMigration]);
      }
      // Update only the original imported copy so an owner's later product edit wins.
      const filterCopy = 'Универсальные сменные фильтры для питьевых фонтанов, совместимые с большинством моделей и задерживающие частицы и загрязнения в воде';
      const filterDetails = JSON.stringify([
        'В коробочке 3 сменных фильтра'
      ]);
      await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
        WHERE id=$1 AND description IN (
          'Набор сменных фильтров для поилки HeyboPet',
          'Сменные фильтры для питьевого фонтана HeyboPet HB-PWFS-S30S: задерживают частицы и загрязнения в воде',
          'Сменные фильтры для питьевых фонтанов: помогают задерживать частицы и загрязнения в воде')
          AND (details='["В коробочке 3 сменных фильтра"]'::jsonb OR
            details='["В коробочке 3 сменных фильтра","Совместимость подтверждена с моделью HB-PWFS-S30S","Совместимость с другими моделями поилок не подтверждена"]'::jsonb OR
            details='["В коробочке 3 сменных фильтра","Подходят для фонтанов с фильтром такой же формы и размера","Перед покупкой сравните фильтр с тем, который используется в вашей поилке"]'::jsonb)`,
      ['heybopet-pwf-filters-3', filterCopy, filterDetails]);
      await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb
        WHERE id=$1 AND description IN (
          'Набор сменных фильтров для поилки HeyboPet',
          'Сменные фильтры для питьевого фонтана HeyboPet HB-PWFS-S30S: задерживают частицы и загрязнения в воде',
          'Сменные фильтры для питьевых фонтанов: помогают задерживать частицы и загрязнения в воде')
          AND (details='["В коробочке 3 сменных фильтра"]'::jsonb OR
            details='["В коробочке 3 сменных фильтра","Совместимость подтверждена с моделью HB-PWFS-S30S","Совместимость с другими моделями поилок не подтверждена"]'::jsonb OR
            details='["В коробочке 3 сменных фильтра","Подходят для фонтанов с фильтром такой же формы и размера","Перед покупкой сравните фильтр с тем, который используется в вашей поилке"]'::jsonb)`,
      ['heybopet-pwf-filters-3-box', filterCopy, filterDetails]);
    }
    // Test inventories have no corresponding owner sales or expense movements.
    if (items === products && !isStaging()) {
      const saleMigration = 'owner_offsite_pouch_sale_2026_11_21';
      const recorded = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [saleMigration]);
      if (!recorded.rows.length) {
        for (const [id, name, amount] of [
          ['royalcanin-93e8aeca-85g', 'Royal Canin Kitten 85 g', '14.90'],
          ['leonardo-wet-pure-chicken-85g', 'Leonardo Finest Selection Pure Chicken 85 g', '13.10']
        ]) {
          const { rows: stock } = await client.query(`SELECT stock_quantity,reserved_quantity
            FROM catalog_variants WHERE id=$1 FOR UPDATE`, [id]);
          if (!stock.length || Number(stock[0].stock_quantity) - Number(stock[0].reserved_quantity) < 10)
            throw new Error(`Insufficient free stock for owner-confirmed offsite sale: ${id}`);
          const { rows: changed } = await client.query(`UPDATE catalog_variants SET
            stock_quantity=stock_quantity-10,updated_at=now() WHERE id=$1
            RETURNING stock_quantity,reserved_quantity`, [id]);
          await client.query(`INSERT INTO inventory_movements
            (id,variant_id,idempotency_key,reason,delta_on_hand,delta_reserved,
             on_hand_after,reserved_after,note)
            VALUES($1,$2,$3,'manual_sale',-10,0,$4,$5,$6)`,
          [randomUUID(), id, `owner_offsite_sale_2026_11_21_${id}`,
            changed[0].stock_quantity, changed[0].reserved_quantity,
            `Owner-confirmed sale of 10 ${name}; EUR ${amount} line; EUR 28.00 total awaiting payment via Ukrainian card; invoice pending`]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [saleMigration]);
      }
      const ledgerMigration = 'owner_offsite_pouch_sale_paid_ledger_2026_11_21';
      const ledgerRecorded = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [ledgerMigration]);
      if (!ledgerRecorded.rows.length) {
        const saleId = randomUUID();
        await client.query(`INSERT INTO external_sales
          (id,reference,sale_date,customer_note,payment_channel,payment_status,paid_on,
           gross_cents,product_cost_cents,gift_cost_cents,documentation_status,note)
          VALUES($1,$2,$3,$4,$5,'paid',$3,2800,2279,46,'pending',$6)`,
        [saleId, 'neighbor-pouches-2026-11-21', '2026-11-21', 'Соседка', 'privatbank_ua',
          'Владелец подтвердил получение оплаты на украинскую карту; банковская сумма и документ отдельно не проверены']);
        for (const [variantId, unitPriceCents, purchaseCostCents] of [
          ['royalcanin-93e8aeca-85g', 149, 1253],
          ['leonardo-wet-pure-chicken-85g', 131, 1026]
        ]) {
          const linked = await client.query(`INSERT INTO external_sale_items
            (sale_id,variant_id,quantity,unit_price_cents,purchase_cost_cents,stock_movement_id)
            SELECT $1,$2,10,$3,$4,id FROM inventory_movements WHERE idempotency_key=$5`,
          [saleId, variantId, unitPriceCents, purchaseCostCents,
            `owner_offsite_sale_2026_11_21_${variantId}`]);
          if (linked.rowCount !== 1)
            throw new Error(`Missing stock movement for paid offsite sale: ${variantId}`);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [ledgerMigration]);
      }
      const expenseMigration = 'owner_personal_and_welcome_expenses_2026_11_21';
      const expenseRecorded = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [expenseMigration]);
      if (!expenseRecorded.rows.length) {
        const leonardoId = 'leonardo-wet-pure-chicken-85g';
        const fountainId = 'heybopet-hb-pwfs-s30s-white';
        const { rows: balances } = await client.query(`SELECT id,stock_quantity,reserved_quantity
          FROM catalog_variants WHERE id=ANY($1::text[]) ORDER BY id FOR UPDATE`,
        [[leonardoId, fountainId]]);
        const stock = new Map(balances.map(row => [row.id, row]));
        if (Number(stock.get(leonardoId)?.stock_quantity) !== 6 ||
            Number(stock.get(fountainId)?.stock_quantity) !== 20 ||
            Number(stock.get(leonardoId)?.reserved_quantity) > 4 ||
            Number(stock.get(fountainId)?.reserved_quantity) > 19) {
          console.warn('Owner expense import paused: live stock differs from the owner-confirmed 6 Leonardo and 20 white fountains');
        } else {
          const saleReference = 'neighbor-pouches-2026-11-21';
          const expenses = [
            ['leonardo-personal', 'Leonardo Finest Selection Pure Chicken 85 г', '931251',
              leonardoId, 1, 103, 'personal', 'Коты владельца', null],
            ['leonardo-anton-gift', 'Leonardo Finest Selection Pure Chicken 85 г', '931251',
              leonardoId, 1, 103, 'welcome_gift', 'Антон', null],
            ['churu-personal-three', 'Churu лосось и курица, отдельные тюбики', '949577',
              null, 3, 138, 'personal', 'Коты владельца', null],
            ['churu-anton-gift', 'Churu лосось и курица, отдельный тюбик', '949577',
              null, 1, 46, 'welcome_gift', 'Антон', null],
            ['churu-neighbor-gift', 'Churu лосось и курица, отдельный тюбик', '949577',
              null, 1, 46, 'welcome_gift', 'Соседка', saleReference],
            ['fresh-duck-personal', 'Leonardo Fresh Duck & Poultry 4 кг', '931040',
              null, 1, 3320, 'personal', 'Коты владельца', null],
            ['fountain-personal', 'HeyboPet белая поилка HB-PWFS-S30S', 'HB-PWFS-S30S',
              fountainId, 1, 2927, 'personal', 'Коты владельца', null]
          ];
          for (const [suffix,itemName,supplierSku,variantId,quantity,totalCost,category,
            recipient,relatedSale] of expenses) {
            const reference = `owner-expense-2026-11-21-${suffix}`;
            let movementId = null;
            if (variantId) {
              const { rows: changed } = await client.query(`UPDATE catalog_variants
                SET stock_quantity=stock_quantity-$2,updated_at=now()
                WHERE id=$1 RETURNING stock_quantity,reserved_quantity`, [variantId,quantity]);
              movementId = randomUUID();
              await client.query(`INSERT INTO inventory_movements
                (id,variant_id,idempotency_key,reason,delta_on_hand,delta_reserved,
                 on_hand_after,reserved_after,note,unit_cost_cents,unit_cost_includes_iva,writeoff_total_cents)
                VALUES($1,$2,$3,$4,$5,0,$6,$7,$8,$9,true,$10)`,
              [movementId,variantId,reference,
                category === 'personal' ? 'personal_expense' : 'marketing_expense',
                -quantity,changed[0].stock_quantity,changed[0].reserved_quantity,
                `${recipient}; ${itemName}; фактическая стоимость партии ${totalCost} центов`,Math.round(totalCost/quantity),totalCost]);
            }
            await client.query(`INSERT INTO owner_expenses
              (id,reference,expense_date,item_name,supplier_sku,variant_id,quantity,
               total_cost_cents,category,recipient,stock_movement_id,
               related_sale_reference,note)
              VALUES($1,$2,'2026-11-21',$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
            [randomUUID(),reference,itemName,supplierSku,variantId,quantity,totalCost,
              category,recipient,movementId,relatedSale,
              'Подтверждено владельцем 21.11; дата фактического использования не уточнена']);
          }
          await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [expenseMigration]);
        }
      }
    }
    if (items === products) {
      const duvoPhotoMigration = 'duvo_duck_jerkies_verified_photo_2026_12_09';
      const duvoPhotoDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [duvoPhotoMigration]);
      if (!duvoPhotoDone.rowCount) {
        const id = 'yagu-7516214-studio';
        const oldImage = '/media/yagu/7516214-studio-v1.webp';
        const newImage = 'https://img.catmandog.es/assets/yagu/duvo-duck-jerkies-7516214-v2.webp';
        await client.query(`UPDATE catalog_products SET image_path=$2,
          source=CASE WHEN source->'image'->>'src'=$3
            THEN jsonb_set(source,'{image,src}',to_jsonb($2::text),true) ELSE source END
          WHERE id=$1 AND image_path=$3`, [id, newImage, oldImage]);
        await client.query(`UPDATE catalog_variants SET image_path=$2,
          source=CASE WHEN source->'image'->>'src'=$3
            THEN jsonb_set(source,'{image,src}',to_jsonb($2::text),true) ELSE source END,
          updated_at=now()
          WHERE id=$1 AND image_path=$3`, [id, newImage, oldImage]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [duvoPhotoMigration]);
      }
      await publishAcanaStudioImages(client);
      const migration = 'orijen_per_pack_images_2026_11_28';
      const done = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [migration]);
      if (!done.rowCount) {
        for (const [variantId, [productId, previousImage]] of orijenPackImages) {
          await client.query(`UPDATE catalog_variants SET image_path=$3,updated_at=now()
            WHERE id=$1 AND product_id=$2 AND image_path IS NOT DISTINCT FROM $4::text`,
          [variantId, productId, orijenPackImageUrl(variantId), previousImage]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [migration]);
      }
      const leonardoMigration = 'leonardo_exact_pack_images_2026_11_28';
      const leonardoDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [leonardoMigration]);
      if (!leonardoDone.rowCount) {
        const defaultVariantIds = new Map(products.map(product => [product.id, product.defaultVariantId]));
        for (const [variantId, { productId, previousImage, url }] of leonardoStudioImages) {
          await client.query(`UPDATE catalog_variants SET image_path=$3,
            source=CASE WHEN source->'image'->>'src'=$4
              THEN jsonb_set(source,'{image,src}',to_jsonb($3::text),true) ELSE source END,
            updated_at=now()
            WHERE id=$1 AND product_id=$2 AND (image_path IS NULL OR image_path=$4)`,
          [variantId, productId, url, previousImage]);
          if (defaultVariantIds.get(productId) === variantId) {
            await client.query(`UPDATE catalog_products SET image_path=$2,
              source=CASE WHEN source->'image'->>'src'=$3
                THEN jsonb_set(source,'{image,src}',to_jsonb($2::text),true) ELSE source END
              WHERE id=$1 AND (image_path IS NULL OR image_path=$3)`,
            [productId, url, previousImage]);
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [leonardoMigration]);
      }
      for (const [migration, packImages] of royalCaninPackImageBatches) {
        const applied = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [migration]);
        if (applied.rowCount) continue;
        for (const [sku, [productId, previousImage, targetImage]] of packImages) {
          await client.query(`UPDATE catalog_variants SET image_path=$3,updated_at=now()
            WHERE id=$1 AND product_id=$2 AND image_path IS NOT DISTINCT FROM $4::text`,
          [sku, productId, targetImage ?? royalCaninOriginalPackImageUrl(sku), previousImage]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [migration]);
      }
      const ownatImageMigration = 'ownat_verified_pack_images_2026_11_28';
      const ownatImagesDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [ownatImageMigration]);
      if (!ownatImagesDone.rowCount) {
        for (const [sku, productId] of ownatPackImages) {
          await client.query(`UPDATE catalog_variants SET image_path=$3,updated_at=now()
            WHERE id=$1 AND product_id=$2 AND image_path IS NULL`,
          [sku, productId, ownatPackImageUrl(sku)]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [ownatImageMigration]);
      }
      // This SKU has no verified 1.8 kg packshot yet. Its existing NULL
      // variant path must not inherit the newly approved 300 g parent image.
      const salmonGuard = 'leonardo_salmon_1800g_image_guard_2026_11_28';
      const salmonGuardDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [salmonGuard]);
      if (!salmonGuardDone.rowCount) {
        await client.query(`UPDATE catalog_variants SET image_path=$2,updated_at=now()
          WHERE id=$1 AND product_id='leonardo-salmon' AND image_path IS NULL`,
        ['leonardo-salmon-1800g', 'https://img.catmandog.es/assets/food/editorial/leonardo-salmon-v1.webp']);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [salmonGuard]);
      }
      const ownatCopyMigration = 'ownat_editorial_copy_2026_11_28';
      const ownatCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [ownatCopyMigration]);
      if (!ownatCopyDone.rowCount) {
        for (const [id, copy] of Object.entries(catalogEditorialOwnat)) {
          const params = [id, copy.description, JSON.stringify(copy.details), copy.previousDescription];
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`, params);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`, params);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [ownatCopyMigration]);
      }
      const gscWaveMigration = 'gsc_priority_editorial_copy_2026_11_28';
      const gscWaveDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [gscWaveMigration]);
      if (!gscWaveDone.rowCount) {
        for (const [id, copy] of Object.entries(catalogEditorialGscWave)) {
          const params = [id, copy.description, JSON.stringify(copy.details), copy.previousDescription];
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`, params);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`, params);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [gscWaveMigration]);
      }
      const ciaoStewCopyMigration = 'ciao_stew_exact_unit_copy_2026_11_28';
      const ciaoStewCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [ciaoStewCopyMigration]);
      if (!ciaoStewCopyDone.rowCount) {
        const id = 'tc-db3fbe95f1';
        const copy = catalogEditorialGscWave[id];
        const params = [id, copy.description, JSON.stringify(copy.details), copy.previousDescription];
        await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
          WHERE id=$1 AND description=$4`, params);
        await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
          WHERE product_id=$1 AND description=$4`, params);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [ciaoStewCopyMigration]);
      }
      const granulaStartCopyMigration = 'leonardo_granula_start_copy_2026_11_29';
      const granulaStartCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [granulaStartCopyMigration]);
      if (!granulaStartCopyDone.rowCount) {
        const id = 'leonardo-granula-start';
        const copy = catalogEditorialLeonardo[id];
        const params = [id, copy.description, JSON.stringify(copy.details), copy.previousDescription];
        await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
          WHERE id=$1 AND description=$4`, params);
        await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
          WHERE product_id=$1 AND description=$4`, params);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [granulaStartCopyMigration]);
      }
      const granulaStartEanMigration = 'leonardo_granula_start_ean_2026_11_29';
      const granulaStartEanDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [granulaStartEanMigration]);
      if (!granulaStartEanDone.rowCount) {
        const product = products.find(item => item.id === 'leonardo-granula-start');
        for (const variant of product.variants) {
          await client.query(`UPDATE catalog_variants SET
            source=jsonb_set(source,'{ean}',to_jsonb($2::text)),updated_at=now()
            WHERE id=$1 AND product_id=$3 AND coalesce(source->>'ean','')=''`,
          [variant.id, variant.ean, product.id]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [granulaStartEanMigration]);
      }
      const remainingCopyMigration = 'remaining_catalog_editorial_2026_11_29';
      const remainingCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [remainingCopyMigration]);
      if (!remainingCopyDone.rowCount) {
        for (const [id, copy] of Object.entries(catalogEditorialRemaining)) {
          const previous = copy.previousLiveDescription || copy.previousDescription;
          const details = JSON.stringify(copy.details);
          await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
            WHERE id=$1 AND description=$4`, [id, copy.description, details, previous]);
          await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
            WHERE product_id=$1 AND description=$4`, [id, copy.description, details, previous]);
          for (const [variantId, oldDescription] of Object.entries(copy.previousVariantDescriptions || {})) {
            await client.query(`UPDATE catalog_variants SET description=$3,details=$4::jsonb,updated_at=now()
              WHERE product_id=$1 AND id=$2 AND description=$5`,
            [id, variantId, copy.description, details, oldDescription]);
          }
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [remainingCopyMigration]);
      }
      const pacificaDistrivetMigration = 'acana_pacifica_2kg_distrivet_2026_12_10';
      const pacificaDistrivetDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [pacificaDistrivetMigration]);
      if (!pacificaDistrivetDone.rowCount) {
        const variantId = 'cmd-source-sku-fed555ebbd6d68b1';
        const code = 'ACR205';
        const supplier = directSupplierSource(variantId, { supplierCode: code });
        const source = { supplier: supplier.supplier, supplierCode: code, supplierUrl: supplier.url,
          supplierChannel: supplier.channel, ean: '064992541200' };
        await client.query(`UPDATE catalog_variants SET
          source=coalesce(source,'{}'::jsonb)||$3::jsonb,source_orderable=true,updated_at=now()
          WHERE id=$1 AND product_id=$2 AND active=true AND availability='source_on_demand'`,
        [variantId, 'cmd-source-4c1d8462a78eb6de', source]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [pacificaDistrivetMigration]);
      }
      const towerSaleHoldMigration = 'duvo_tower_sale_hold_2026_12_10';
      const towerSaleHoldDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [towerSaleHoldMigration]);
      if (!towerSaleHoldDone.rowCount) {
        await client.query(`UPDATE catalog_variants SET
          sale_status='unavailable',source_orderable=false,updated_at=now()
          WHERE id=$1 AND product_id=$2 AND active=true`,
        ['yagu-7502810-catalog-pack', 'yagu-7502810']);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [towerSaleHoldMigration]);
      }
      const towerEanMigration = 'duvo_tower_verified_ean_2026_12_10';
      const towerEanDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [towerEanMigration]);
      if (!towerEanDone.rowCount) {
        const productId = 'yagu-7502810';
        const variantId = 'yagu-7502810-catalog-pack';
        const ean = '5414365059613';
        await client.query(`UPDATE catalog_products SET
          source=jsonb_set(coalesce(source,'{}'::jsonb),'{ean}',to_jsonb($2::text))
          WHERE id=$1 AND coalesce(source->>'ean','')=''`, [productId, ean]);
        await client.query(`UPDATE catalog_variants SET
          source=jsonb_set(coalesce(source,'{}'::jsonb),'{ean}',to_jsonb($3::text)),updated_at=now()
          WHERE id=$1 AND product_id=$2 AND coalesce(source->>'ean','')=''`,
        [variantId, productId, ean]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [towerEanMigration]);
      }
      const nutriMaltEanMigration = 'gimcat_nutri_malt_wrong_ean_2026_12_10';
      const nutriMaltEanDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [nutriMaltEanMigration]);
      if (!nutriMaltEanDone.rowCount) {
        await client.query(`UPDATE catalog_products SET source=source-'ean'
          WHERE id=$1 AND source->>'ean'=$2`, ['tc-629d7d8db7', '4002064427065']);
        await client.query(`UPDATE catalog_variants SET source=source-'ean',updated_at=now()
          WHERE id=$1 AND product_id=$2 AND source->>'ean'=$3`,
        ['tc-629d7d8db7-reference-pack', 'tc-629d7d8db7', '4002064427065']);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [nutriMaltEanMigration]);
      }
      const nutriplusRetailMigration = 'nutriplus_approved_retail_2026_12_10';
      const nutriplusRetailDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [nutriplusRetailMigration]);
      if (!nutriplusRetailDone.rowCount) {
        const approvedPrices = [
          ['dog-nutriplus-adult-chicken-4000004', 1320, 1416],
          ['dog-nutriplus-adult-chicken-4000026', 4224, 4990],
          ['dog-nutriplus-wet-lamb-4000202', 250, 400],
        ];
        for (const [id, previousPrice, newPrice] of approvedPrices) {
          await client.query(`UPDATE catalog_variants SET
            price_override_cents=$3,price_confirmed=true,updated_at=now()
            WHERE id=$1 AND active=true
              AND coalesce(price_override_cents,source_price_cents)=$2`,
          [id, previousPrice, newPrice]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [nutriplusRetailMigration]);
      }

      const nutriplusImagesMigration = 'nutriplus_chicken_exact_3kg_image_2026_12_10';
      const nutriplusImagesDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [nutriplusImagesMigration]);
      if (!nutriplusImagesDone.rowCount) {
        const productId = 'dog-nutriplus-adult-chicken';
        const oldImage = 'https://img.catmandog.es/assets/dog/editorial/dog-nutriplus-adult-chicken-v1.webp';
        const threeKgImage = 'https://img.catmandog.es/assets/dog/editorial/dog-nutriplus-adult-chicken-3kg-v2.webp';
        await client.query(`UPDATE catalog_products SET image_path=$2,
          source=jsonb_set(source,'{image,src}',to_jsonb($2::text),true)
          WHERE id=$1 AND image_path=$3`, [productId, threeKgImage, oldImage]);
        await client.query(`UPDATE catalog_variants SET image_path=$3,
          source=jsonb_set(source,'{image,src}',to_jsonb($3::text),true),updated_at=now()
          WHERE id=$1 AND product_id=$2 AND (image_path IS NULL OR image_path=$4)`,
        ['dog-nutriplus-adult-chicken-4000004', productId, threeKgImage, oldImage]);
        await client.query(`UPDATE catalog_variants SET image_path=$3,
          source=jsonb_set(source,'{image,src}',to_jsonb($3::text),true),updated_at=now()
          WHERE id=$1 AND product_id=$2 AND (image_path IS NULL OR image_path=$3)`,
        ['dog-nutriplus-adult-chicken-4000026', productId, oldImage]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [nutriplusImagesMigration]);
      }
      const balconyNetPackMigration = 'duvo_balcony_net_exact_packs_2026_12_10';
      const balconyNetPackDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [balconyNetPackMigration]);
      if (!balconyNetPackDone.rowCount) {
        const productId = 'yagu-duvo-balcony-net';
        const oldImage = '/media/yagu/balcony-net.webp?v=graphite-1';
        for (const [sku, ean] of [['7611509', '5414365328559'], ['7611510', '5414365328580']]) {
          const photo = `https://img.catmandog.es/assets/yagu/editorial/duvo-balcony-net-${sku}-studio-v2.webp`;
          await client.query(`UPDATE catalog_variants SET image_path=$3,
            source=jsonb_set(source,'{image,src}',to_jsonb($3::text),true)
              ||jsonb_build_object('ean',$4::text),updated_at=now()
            WHERE id=$1 AND product_id=$2 AND (image_path IS NULL OR image_path=$5)`,
          [`yagu-${sku}`, productId, photo, ean, oldImage]);
        }
        const mainPhoto = 'https://img.catmandog.es/assets/yagu/editorial/duvo-balcony-net-7611509-studio-v2.webp';
        await client.query(`UPDATE catalog_products SET image_path=$2,
          source=jsonb_set(source,'{image,src}',to_jsonb($2::text),true)
          WHERE id=$1 AND image_path=$3`, [productId, mainPhoto, oldImage]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [balconyNetPackMigration]);
      }
      const ebiFilterPackMigration = 'ebi_mango_cascade_two_filters_2026_11_29';
      const ebiFilterPackDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [ebiFilterPackMigration]);
      if (!ebiFilterPackDone.rowCount) {
        const id = 'yagu-7815320';
        const copy = catalogEditorialRemaining[id];
        const details = JSON.stringify(copy.details);
        await client.query('UPDATE catalog_products SET details=$2::jsonb WHERE id=$1 AND description=$3',
          [id, details, copy.description]);
        await client.query(`UPDATE catalog_variants SET label=$2, details=$3::jsonb,
          source=source||jsonb_build_object('ean',$4::text,'label',$2::text,'weight',$2::text,
            'sizes',jsonb_build_array($2::text)),updated_at=now()
          WHERE id=$1 AND product_id=$5 AND label=$6`,
          ['yagu-7815320-catalog-pack', '2 фильтра', details, '4047059415320', id,
            'Фильтр - количество в упаковке уточнить']);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [ebiFilterPackMigration]);
      }
      const packCopyMigration = 'sanicat_gold_bezopet_copy_2026_11_29';
      const packCopyDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [packCopyMigration]);
      if (!packCopyDone.rowCount) {
        const id = 'yagu-2170005';
        const gold = catalogEditorialRemaining[id];
        const name = ['Sanicat Ultra Gold - комкующийся наполнитель',
          'Sanicat Active Gold - комкующийся наполнитель'];
        const oldDescription = 'Sanicat Gold - комкующийся бентонитовый наполнитель для кошачьего лотка. Собравшиеся комки удобно удалять совком, оставляя сухую часть наполнителя в лотке.';
        const params = [id, gold.description, JSON.stringify(gold.details), oldDescription];
        await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
          WHERE id=$1 AND description=$4`, params);
        await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
          WHERE product_id=$1 AND description=$4`, params);
        await client.query(`UPDATE catalog_products SET name=$3,
          source=source||jsonb_build_object('name',$3::text)
          WHERE id=$1 AND name=$2`, [id, ...name]);
        await client.query(`UPDATE catalog_variants SET source=source||jsonb_build_object('name',$3::text),
          updated_at=now() WHERE product_id=$1 AND source->>'name'=$2`, [id, ...name]);
        const bezopetId = 'tc-636d6973f1';
        const bezopet = catalogEditorialRemaining[bezopetId];
        const paste = [bezopetId, bezopet.description, JSON.stringify(bezopet.details), bezopet.previousDescription];
        await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
          WHERE id=$1 AND description=$4`, paste);
        await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,updated_at=now()
          WHERE product_id=$1 AND description=$4`, paste);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [packCopyMigration]);
      }
      const yaguDetailsMigration = 'yagu_verified_variant_details_2026_11_28';
      const yaguDetailsDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [yaguDetailsMigration]);
      if (!yaguDetailsDone.rowCount) {
        const bed = products.find(product => product.id === 'yagu-donut-pana').variants
          .find(variant => variant.id === 'yagu-1128036');
        await client.query(`UPDATE catalog_variants SET label=$2,updated_at=now()
          WHERE id=$1 AND product_id='yagu-donut-pana' AND label=$3`,
        [bed.id, bed.label, 'Бежевый · T2 · 65 × 65 × 13 см']);
        const scissors = products.find(product => product.id === 'yagu-7510082-studio');
        const previousDescription = 'Небольшие ножницы с кольцевыми ручками для аккуратной стрижки когтей домашних животных';
        const details = [scissors.id, scissors.description, JSON.stringify(scissors.details), previousDescription];
        await client.query(`UPDATE catalog_products SET description=$2,details=$3::jsonb
          WHERE id=$1 AND description=$4`, details);
        await client.query(`UPDATE catalog_variants SET description=$2,details=$3::jsonb,label=$5,updated_at=now()
          WHERE id=$1 AND product_id=$1 AND description=$4 AND label=$6`,
        [...details, scissors.variants[0].label, 'Для небольших животных']);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [yaguDetailsMigration]);
      }
      const yaguInvoiceHeightMigration = 'yagu_1128036_invoice_height_2026_11_28';
      const yaguInvoiceHeightDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [yaguInvoiceHeightMigration]);
      if (!yaguInvoiceHeightDone.rowCount) {
        const bed = products.find(product => product.id === 'yagu-donut-pana').variants
          .find(variant => variant.id === 'yagu-1128036');
        await client.query(`UPDATE catalog_variants SET label=$2,updated_at=now()
          WHERE id=$1 AND product_id='yagu-donut-pana' AND label=$3`,
        [bed.id, bed.label, 'Бежевый · T2 · 65 × 65 см']);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [yaguInvoiceHeightMigration]);
      }
      const gulliverFridaMigration = 'yagu_1128077_bed_copy_2026_12_06';
      const gulliverFridaDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [gulliverFridaMigration]);
      if (!gulliverFridaDone.rows.length) {
        const bed = products.find(product => product.id === 'yagu-1128077-studio');
        const [variant] = bed.variants;
        await client.query(`UPDATE catalog_products SET name=$2,
          source=source||jsonb_build_object('name',$2::text,'optionLabel',$3::text,'sizes',jsonb_build_array($4::text))
          WHERE id=$1 AND name=$5`,
        [bed.id, bed.name, bed.optionLabel, variant.label, 'Yagu Gulliver Frida']);
        await client.query(`UPDATE catalog_variants SET label=$2,updated_at=now(),
          source=source||jsonb_build_object('label',$2::text,'sizes',jsonb_build_array($2::text),
            'name',$3::text,'optionLabel',$4::text)
          WHERE id=$1 AND product_id=$1 AND label=$5`,
        [bed.id, variant.label, bed.name, bed.optionLabel, 'Каки и коричневый, T2']);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [gulliverFridaMigration]);
      }
      // Undo only the status changes made by the earlier intake-hold migration.
      // Owner changes after that transaction and rows never changed by it are untouched.
      const independentSaleMigration = 'merchant_feed_independent_from_sale_2026_12_05';
      const separationDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1', [independentSaleMigration]);
      if (!separationDone.rowCount) {
        const pendingDecemberSkus = [
          'yagu-7517046-catalog-pack', 'yagu-7514634-catalog-pack', 'dog-duvo-huggi-rabbit-7516407',
          'yagu-1128224', 'yagu-1128188', 'yagu-1128244', 'yagu-1127850-studio', 'yagu-1128044-studio',
          'dog-yagu-donut-turquoise-1127723', 'yagu-1127836-studio', 'yagu-1128027',
          'yagu-7515812-catalog-pack', 'yagu-9235036-catalog-pack', 'yagu-1128085', 'yagu-1127841-studio'
        ];
        await client.query(`UPDATE catalog_variants v SET sale_status='available',updated_at=now()
          FROM catalog_migrations m WHERE m.name='merchant_unaccepted_sale_hold_2026_12_05'
            AND v.updated_at=m.applied_at AND v.sale_status='unavailable' AND v.id=ANY($1::text[])`,
          [pendingDecemberSkus]);
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [independentSaleMigration]);
      }
      const retailPilotMigration = 'hills_advance_retail_delivery_2026_12_07';
      const retailPilotDone = await client.query('SELECT 1 FROM catalog_migrations WHERE name=$1',
        [retailPilotMigration]);
      if (!retailPilotDone.rowCount) {
        for (const [id, { procurement, price = procurement }] of Object.entries(hillsAdvanceRetailPilot)) {
          const retailEvidence = {
            supplier: procurement.supplier, supplierCode: procurement.code,
            supplierUrl: procurement.url, supplierChannel: 'Розничная закупка',
            retailProcurement: procurement,
            retailPrice: { amount: price.amount, currency: 'EUR', status: 'confirmed',
              sourceName: price.supplier, sourceUrl: price.url, checkedAt: price.checkedAt,
              shippingIncluded: false }
          };
          await client.query(`UPDATE catalog_variants SET
            source_price_cents=$2,price_confirmed=true,source_orderable=true,
            availability='source_on_demand',sale_status='available',
            source=coalesce(source,'{}'::jsonb)||$3::jsonb,updated_at=now()
            WHERE id=$1 AND active=true AND sale_status='unavailable' AND price_confirmed=false
              AND price_override_cents IS NULL AND availability IN ('pending','unavailable','source_on_demand')
              AND coalesce(stock_quantity,0)=0`, [id, cents(price.amount), retailEvidence]);
        }
        await client.query('INSERT INTO catalog_migrations(name) VALUES($1)', [retailPilotMigration]);
      }
      // Undo only the four tariff-based closures made by the previous release.
      const restore = await client.query(`INSERT INTO catalog_migrations(name)
        VALUES('rc_restore_cabinet_sizes_20261216') ON CONFLICT DO NOTHING RETURNING name`);
      if (restore.rowCount) {
        await client.query(`UPDATE catalog_variants SET sale_status='available',
          sale_reason=NULL,updated_at=now()
          WHERE sale_status='unavailable'
            AND sale_reason='Фасовка есть у производителя, отсутствует в прайсе Royal Canin Tienda'
            AND id=ANY($1::text[])`, [['rc-british-400g','rc-british-4000g','rc-maine-coon-400g','rc-sterilised-senior-10000g']]);
      }
      for (const [migration, prices] of [
        ['yagu_owner_markup_20261216', yaguOwnerPrices],
        ['care_owner_markup_20261216', careOwnerPrices],
      ]) {
        const ownerPrices = await client.query(`INSERT INTO catalog_migrations(name)
          VALUES($1) ON CONFLICT DO NOTHING RETURNING name`, [migration]);
        if (!ownerPrices.rowCount) continue;
        for (const [id, [previous, price]] of prices) {
          await client.query(`UPDATE catalog_variants SET
            price_override_cents=$3,price_confirmed=true,updated_at=now()
            WHERE id=$1 AND active=true AND coalesce(price_override_cents,source_price_cents)=$2`,
          [id, previous, price]);
        }
      }
      // Add an editable note once. A later review can remove the tag without a redeploy.
      const watch = await client.query(`INSERT INTO catalog_migrations(name)
        VALUES('assortment_watch_20261216') ON CONFLICT DO NOTHING RETURNING name`);
      if (watch.rowCount) {
        const notes = [
          ['tc-84ace3f3f7-yagu-T68669', 'Проверить розницу и альтернативный тариф до решения по ассортименту.'],
          ['tc-84ace3f3f7-yagu-T68670', 'Проверить розницу и альтернативный тариф до решения по ассортименту.'],
          ['dog-duvo-huggi-rabbit-7516407', 'Проверить розницу и альтернативный тариф до решения по ассортименту.'],
          ['dog-yagu-harness-blue-1128110', 'Проверить розницу и альтернативный тариф до решения по ассортименту.'],
          ['yagu-2170004-catalog-pack', 'Проверить розницу и альтернативный тариф до решения по ассортименту.'],
          ['dog-yagu-harness-blue-1128108', 'Проверить розницу и альтернативный тариф до решения по ассортименту.'],
          ['dog-yagu-harness-blue-1128109', 'Проверить розницу и альтернативный тариф до решения по ассортименту.'],
          ['yagu-7552371-catalog-pack', 'У TodoMascota есть точный товар. В B2B Yagu не найден по коду и EAN.'],
          ['yagu-7500815-catalog-pack', 'Витрина 100 г, текущий формат Yagu 70 г. Не подменять при заказе.'],
          ['yagu-9235142-catalog-pack', 'Закупка Yagu и розница MisMascotas подтверждены. Пересмотреть ассортимент.'],
          ['yagu-1128044-studio', 'У Yagu нельзя выбрать T2. Проверить заказ нужного размера и цвета.'],
          ['yagu-1128038-studio', 'У Yagu нельзя выбрать T2. Проверить заказ нужного размера и цвета.'],
          ['rc-british-400g', 'В испанской рознице есть. В Webshop Royal Canin этой фасовки нет.'],
          ['rc-british-4000g', 'В испанской рознице есть. В Webshop Royal Canin этой фасовки нет.'],
          ['rc-maine-coon-400g', 'В испанской рознице есть. В Webshop Royal Canin этой фасовки нет.'],
          ['rc-sterilised-senior-10000g', 'В испанской рознице есть. В Webshop Royal Canin этой фасовки нет.'],
          ['tc-4b391892b7-reference-pack', 'Albet предлагает лосось в ассорти. Проверить одиночную пачку в Terranova.'],
          ['orijen-regional-red-340g', 'В Distrivet по EAN указана собачья версия. Для кошек проверять отдельно в Barakaldo.'],
          ['tc-b121011ccc-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-b85b72cc24-reference-pack', 'В Albet есть тариф, но при проверке 16.12 кнопка заказа была отключена. Перепроверить.'],
          ['tc-7934eaf44b-reference-pack', 'В Albet есть тариф, но при проверке 16.12 кнопка заказа была отключена. Перепроверить.'],
          ['tc-b5a74b28d5-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-0e0e3831a6-reference-pack', 'Формат 15 × 10 г. Проверить цену Catit España для артикула 44459.'],
          ['tc-82b5e1f561-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-c4fc3a3e21-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-57f941fe4f-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-185b159101-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-5da4b0e874-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-0206d66a70-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-84ace3f3f7-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-629d7d8db7-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-719843e78f-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-5477267745-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-bfbb53d6d1-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-06a4db0143-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-1877f4a340-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-ea417c8cdd-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-157b188bba-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-0c0460f2f4-reference-pack', 'Пересмотреть ассортимент и цену по базовому тарифу.'],
          ['tc-636d6973f1-reference-pack', 'Сравнить тариф Distrivet с Kiwoko. Разница существенная.'],
          ['tc-f617e6e32b-reference-pack', 'Подтверждена только розница. Пересмотреть цену и канал закупки.'],
          ['tc-24dd160a68-reference-pack', 'Сверить EAN Liquid Snack. В Kiwoko и Zooplus другой код.'],
        ];
        for (const [id, note] of notes) {
          await client.query(`UPDATE catalog_variants
            SET review_note=concat_ws(' ', $2::text, nullif(review_note,'')),updated_at=now()
            WHERE id=$1 AND review_note NOT LIKE 'Под наблюдением%'
              AND length(review_note)+length($2::text)<500`, [id, 'Под наблюдением · ' + note]);
        }
      }
      // One-time owner decision. Subsequent reactivation belongs to the admin sale status.
      const pause = await client.query(`INSERT INTO catalog_migrations(name)
        VALUES('pause_rc_yagu_formats_20261217') ON CONFLICT DO NOTHING RETURNING name`);
      if (pause.rowCount) {
        for (const [ids, reason] of [
          [['rc-british-400g','rc-british-4000g','rc-maine-coon-400g','rc-sterilised-senior-10000g'],
            'Royal Canin - фасовки нет в тарифе PSR, заказ через Webshop не подтверждён'],
          [['yagu-1128044-studio','yagu-1128038-studio'], 'Yagu - нельзя выбрать лежанку T2 в этом цвете'],
          [['yagu-7552371-catalog-pack'], 'Yagu - мышка 7552371 не найдена в B2B по коду и EAN'],
          [['yagu-7500815-catalog-pack'], 'Yagu - предлагается 70 г, на витрине 100 г']
        ]) {
          await client.query(`UPDATE catalog_variants SET sale_status='unavailable',sale_reason=$2,updated_at=now()
            WHERE id=ANY($1::text[]) AND active=true AND sale_status='available'`, [ids, reason]);
        }
      }
      // Apply once to the reviewed live SKUs. Later admin edits, including 5%, must persist.
      const offerChange = await client.query(`INSERT INTO catalog_migrations(name)
        VALUES('owner_seven_percent_20261223') ON CONFLICT DO NOTHING RETURNING name`);
      if (offerChange.rowCount) {
        const updated = await client.query(`UPDATE catalog_variants
          SET offer_percent=7, updated_at=now()
          WHERE active AND offer_percent=5 AND id=ANY($1::text[]) RETURNING id`, [[
          'acana-first-feast-1800g',
          'acana-grasslands-1800g',
          'acana-hp-indoor-1800g',
          'acana-wet-salmon-85g',
          'acana-puppy-11-4kg',
          'leonardo-salmon-300g',
          'leonardo-wet-pulled-lamb-70g',
          'leonardo-senior-gf-1800g'
        ]]);
        for (const { id } of updated.rows) {
          await client.query(`INSERT INTO admin_audit_events(id,action,target_id,details)
            VALUES($1,'variant_offer_updated',$2,$3)`,
          [randomUUID(), id, { previousPercent: 5, percent: 7, source: 'owner_seven_percent_20261223' }]);
        }
      }
      // The owner accepts local retail replenishment for these six tins only.
      const wetRelease = await client.query(`INSERT INTO catalog_migrations(name)
        VALUES('acana_wet_regular_delivery_20261224') ON CONFLICT DO NOTHING RETURNING name`);
      if (wetRelease.rowCount) {
        const ids = ['beef','chicken','kitten','lamb','salmon','tuna'].map(flavour => `acana-wet-${flavour}-85g`);
        const changed = await client.query(`UPDATE catalog_variants SET
          sale_status='available',sale_reason=NULL,source_orderable=true,
          availability=CASE WHEN stock_quantity>0 THEN 'on_hand' ELSE 'source_on_demand' END,
          updated_at=now() WHERE active AND sale_status='preorder' AND id=ANY($1::text[]) RETURNING id`, [ids]);
        for (const { id } of changed.rows) {
          await client.query(`INSERT INTO admin_audit_events(id,action,target_id,details)
            VALUES($1,'variant_sale_status_updated',$2,$3)`,
          [randomUUID(),id,{previousStatus:'preorder',status:'available',source:'acana_wet_regular_delivery_20261224'}]);
        }
      }
      if (!isStaging()) await seedInitialSalesLedger(client);
    }
    await client.query('COMMIT');
    return rows.length;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}

// Two original Duvo sizes predate the second colours. Only replace those legacy labels.
const legacyColourSizes = new Map([
  ['yagu-7515812-catalog-pack', '30 × 30 × 45 см'],
  ['yagu-7515817-catalog-pack', '30 × 30 × 28 см']
]);

export async function catalogSnapshot(db) {
  const [{ rows }, supplierStates] = await Promise.all([db.query(`SELECT v.id AS variant_id,v.product_id,p.name,p.brand,p.category,p.pet,p.image_path,
    p.description,p.details,p.food_type,v.image_path AS variant_image_path,
    v.description AS variant_description,v.details AS variant_details,
    v.label,v.source AS price_source,v.source->>'weight' AS declared_weight,
    v.source->>'packageWeightKg' AS package_weight_kg,
    v.offer_start,v.offer_end,v.offer_percent,v.source_price_cents,v.price_override_cents,v.purchase_price_cents,
    v.price_confirmed,v.source_orderable,v.availability,v.sale_status,v.sale_reason,v.stock_quantity,v.reserved_quantity,
    (SELECT coalesce(sum(i.quantity),0)::integer FROM order_items i JOIN orders o ON o.id=i.order_id
      WHERE i.variant_id=v.id AND i.source_mode!='on_hand' AND o.payment_status='paid'
        AND o.is_test=false AND o.status IN ('received','packing','delivering')) AS committed_quantity,
    v.reorder_point,v.target_stock,
    v.tax_rate_bps,v.display_priority
    FROM catalog_variants v JOIN catalog_products p ON p.id=v.product_id
    WHERE p.active=true AND v.active=true
      AND coalesce(p.source->>'gift','')='' AND (coalesce(p.source->>'catalogHidden','false')!='true' OR p.id=ANY($1::text[]))
    ORDER BY p.name,v.display_priority DESC,v.label`, [giftBoxIds]),
    supplierSourcingByVariant(db)]);
  const giftRemaining = rows.some(row => giftBoxIds.includes(row.product_id))
    ? await giftBoxRemaining(db) : 0;
  return rows.map(({ price_source, ...row }) => {
    if (row.label && legacyColourSizes.get(row.variant_id) === row.label) {
      const colour = products.find(p => p.id === row.product_id && p.optionLabel === 'Цвет')
        ?.variants.find(v => v.id === row.variant_id)?.label;
      if (colour) row = { ...row, label:colour };
    }
    const supplier = supplierStates.get(row.variant_id);
    const directSource = directSupplierSource(row.variant_id, price_source);
    const price = salePriceDecision({ ...row, price_source });
    const giftBox = giftBoxIds.includes(row.product_id);
    const physicalPickupAvailable = !giftBox && row.availability === 'on_hand' &&
      Number(row.stock_quantity) - Number(row.reserved_quantity || 0) -
      Number(row.committed_quantity || 0) > 0;
    // Procurement evidence is informational. Only free stock qualifies for pickup.
    const storefront_hidden = !heyboPublished(row);
    if (storefront_hidden) row = { ...row, sale_status:'unavailable', sale_reason:'HeyboPet · модель скрыта с витрины' };
    const orderable = row.sale_status !== 'unavailable' && price.accepted &&
      Number.isInteger(price.priceCents) && price.priceCents > 0 && (!giftBox || giftRemaining > 0);
    const sellableNow = orderable && !heyboConfirmationFamilies.has(row.product_id) && row.sale_status !== 'preorder';
    const sourcingAvailability = !orderable ? 'unavailable' :
      physicalPickupAvailable && sellableNow ? 'on_hand' : 'source_on_demand';
    const merchantApproved = merchantDeliverySkuApproved(row.variant_id, physicalPickupAvailable);
    const merchantAvailability = merchantApproved && sellableNow ? 'in_stock' : null;
    return {
      ...row,
      image_path: merchantImageUrl(row.image_path),
      variant_image_path: merchantImageUrl(row.variant_image_path),
      sale_price_cents: price.priceCents, price_accepted: price.accepted,
      price_basis: price.basis, price_review: price.review,
      storefront_hidden, sourcing_availability: sourcingAvailability,
      pickup_available: physicalPickupAvailable && sellableNow,
      delivery_available: sellableNow,
      merchant_approved: merchantApproved,
      merchant_availability: merchantAvailability,
      selected_supplier_units: supplier?.selectedUnits || 0,
      supplier_source_count: supplier?.sourceCount || (directSource ? 1 : 0),
      direct_supplier_verified_at: directSource?.checkedAt || null,
      orderable
    };
  });
}

export function storefrontCatalogRows(rows) {
  return rows.filter(row => !row.storefront_hidden).map(offerRow).map(({
    offer_start, offer_end, offer_percent, storefront_hidden, price_override_cents, source_price_cents, purchase_price_cents, sale_price_cents,
    stock_quantity, reserved_quantity, committed_quantity, reorder_point, target_stock,
    tax_rate_bps, selected_supplier_units, supplier_source_count, sourcing_availability,
    price_basis, price_review, pickup_available, merchant_availability, merchant_approved,
    delivery_available, sale_reason, ...entry
  }) => ({
    ...entry,
    availability: sourcing_availability,
    source_orderable: entry.orderable,
    priceCents: entry.price_accepted ? sale_price_cents : null,
    referencePriceCents: entry.price_accepted ? null : source_price_cents,
    sourceLinkVerified: Number(supplier_source_count) > 0 || Boolean(entry.direct_supplier_verified_at),
    pickupAvailable: pickup_available,
    deliveryAvailable: delivery_available,
    sourcingAvailability: sourcing_availability,
    saleStatus: entry.sale_status,
    orderConfirmationRequired: heyboConfirmationFamilies.has(entry.product_id),
    availableForCart: entry.orderable && !heyboConfirmationFamilies.has(entry.product_id)
  }));
}
