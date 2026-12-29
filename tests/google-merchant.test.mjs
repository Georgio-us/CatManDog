import test from 'node:test';
import assert from 'node:assert/strict';
import { seoDocument, serveMerchantFeed, serveSeo, spanishVariantLabel } from '../server/seo.js';
import { seoProductForId } from '../seo-products.js';
import { stockSeoCopy } from '../stock-seo-copy.js';
import { catalogSnapshot } from '../server/catalog.js';

const stocked = {
  variant_id: 'tc-4e50c58957-reference-pack', product_id: 'tc-4e50c58957',
  name: 'Churu - тунец', brand: 'Churu', label: '4 тюбика × 14 г',
  image_path: 'https://img.catmandog.es/assets/treats-care/editorial/tc-4e50c58957-v1.webp',
  price_override_cents: 329, source_price_cents: 329, price_confirmed: true,
  sale_status: 'available', availability: 'on_hand', stock_quantity: 5,
  reserved_quantity: 0, committed_quantity: 0
};
const dbWith = rows => ({ query: async sql => ({ rows: sql.includes('FROM catalog_variants v JOIN catalog_products p')
  ? rows : [] }) });
const itemsById = body => new Map([...body.matchAll(/<item>(.*?)<\/item>/gu)].map(match =>
  [match[1].match(/<g:id>([^<]+)<\/g:id>/u)[1], match[1]]));
const feedResponse = () => ({ headers: null, body: null,
  writeHead(status, headers) { this.status = status; this.headers = headers; },
  end(body) { this.body = body; } });

test('Merchant feed publishes only manually selected and deliverable variants with accepted prices', async () => {
  const response = feedResponse();
  await serveMerchantFeed({ method: 'GET' }, response, '/google-products.xml', dbWith([
    stocked,
    { ...stocked, variant_id: 'out-of-stock', stock_quantity: 0 },
    { ...stocked, variant_id: 'unapproved-but-in-stock' },
    { ...stocked, variant_id: 'unpriced', price_confirmed: false, price_override_cents: null, source_price_cents: null },
    { ...stocked, variant_id: 'unreleased', product_id: 'not-released' }
  ]));
  assert.equal(response.status, 200);
  assert.equal((response.body.match(/<item>/gu) || []).length, 1);
  assert.match(response.body, /<g:price>3\.29 EUR<\/g:price>/u);
  assert.match(response.body, /<g:availability>in_stock<\/g:availability>/u);
  assert.match(response.body, /<g:gtin>8859387700674<\/g:gtin>/u);
  const item = response.body.match(/<item>(.*?)<\/item>/u)[1];
  assert.match(item, /<g:structured_title><g:digital_source_type>trained_algorithmic_media<\/g:digital_source_type><g:content>Premio cremoso para gatos Churu de atún, 4 × 14 g<\/g:content><\/g:structured_title>/u);
  assert.match(item, /<g:structured_description><g:digital_source_type>trained_algorithmic_media<\/g:digital_source_type><g:content>[^<]+<\/g:content><\/g:structured_description>/u);
  assert.doesNotMatch(item, /<(?:g:)?(?:title|description)>/u);
  assert.doesNotMatch(response.body, /[А-Яа-яЁё]/u);
});

test('Merchant unit pricing uses the total retail contents for weight and volume', async () => {
  const response = feedResponse();
  await serveMerchantFeed({ method: 'GET' }, response, '/google-products.xml', dbWith([
    { ...stocked, category: 'Лакомства', label: '4 × 14 г' },
    { ...stocked, variant_id: 'orijen-original-340g', product_id: 'orijen-original',
      category: 'Корм', label: '340 г', package_weight_kg: '0.34' },
    { ...stocked, variant_id: 'yagu-M0295-studio', product_id: 'yagu-M0295-studio',
      category: 'Уход', label: '300 мл' },
    { ...stocked, variant_id: 'yagu-1128036', product_id: 'yagu-donut-pana',
      category: 'Игрушки и аксессуары', label: 'Бежевый · T2 · 65 × 65 × 15 см' }
  ]));
  const items = [...response.body.matchAll(/<item>(.*?)<\/item>/gu)].map(match => match[1]);
  assert.equal(items.length, 4);
  assert.match(items[0], /<g:unit_pricing_measure>56g<\/g:unit_pricing_measure><g:unit_pricing_base_measure>1kg<\/g:unit_pricing_base_measure>/u);
  assert.match(items[1], /<g:unit_pricing_measure>340g<\/g:unit_pricing_measure><g:unit_pricing_base_measure>1kg<\/g:unit_pricing_base_measure>/u);
  assert.match(items[2], /<g:unit_pricing_measure>300ml<\/g:unit_pricing_measure><g:unit_pricing_base_measure>1l<\/g:unit_pricing_base_measure>/u);
  assert.doesNotMatch(items[3], /unit_pricing_measure/u);
});

test('product structured data matches the selected in-stock variant', async () => {
  const path = seoProductForId(stocked.product_id).path;
  const html = await seoDocument(path, dbWith([stocked]), stocked.variant_id);
  const json = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/u)[1]);
  assert.equal(json['@type'], 'Product');
  assert.equal(json.gtin13, '8859387700674');
  assert.ok(html.includes(`rel="canonical" href="https://catmandog.es${path}"`));
  assert.equal(json.offers.price, '3.29');
  assert.equal(json.offers.url, `https://catmandog.es${path}?variant=${stocked.variant_id}`);
  assert.match(html, /class="detail-price">3,29\s*€<\/div>/u);
  assert.match(html, /class="product-seo-offer">[^<]*En stock.*17:00/u);
  const unavailable = await seoDocument(path, dbWith([{ ...stocked, stock_quantity: 0, sale_status: 'unavailable' }]), stocked.variant_id);
  assert.doesNotMatch(unavailable, /application\/ld\+json/u);
});

test('database-only ACANA product has a crawlable Spanish page and exact variant image in the feed', async () => {
  const productId = 'cmd-source-39c2d5db76be47f7';
  const path = seoProductForId(productId).path;
  const base = { ...stocked, product_id: productId, name: 'ACANA Adult Small Breed',
    brand: 'ACANA', image_path: 'https://img.catmandog.es/assets/acana-parent.webp' };
  const rows = [
    { ...base, variant_id: 'cmd-source-sku-cbceb0e350f22bc6', label: '2 кг', sale_status: 'unavailable', stock_quantity: 0 },
    { ...base, variant_id: 'acana-puppy-small-breed-6kg', label: '6 кг', stock_quantity: 1,
      variant_image_path: 'https://img.catmandog.es/assets/acana-puppy-small-breed-6kg.webp' }
  ];
  const html = await seoDocument(path, dbWith(rows), 'acana-puppy-small-breed-6kg');
  assert.match(html, /<h1>ACANA Adult Small Breed - pienso para perros adultos de razas pequeñas<\/h1>/u);
  assert.match(html, /<img src="https:\/\/img\.catmandog\.es\/assets\/acana-puppy-small-breed-6kg\.webp"/u);
  assert.doesNotMatch(html, /<meta name="robots" content="noindex/u);
  const json = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/u)[1]);
  assert.equal(json.sku, 'acana-puppy-small-breed-6kg');
  assert.deepEqual(json.image, ['https://img.catmandog.es/assets/acana-puppy-small-breed-6kg.webp']);
  const feed = feedResponse();
  await serveMerchantFeed({ method: 'GET' }, feed, '/google-products.xml', dbWith(rows));
  assert.equal((feed.body.match(/<item>/gu) || []).length, 1);
  assert.match(feed.body, /<link>https:\/\/catmandog\.es\/producto\/acana-adult-small-breed\?variant=acana-puppy-small-breed-6kg<\/link>/u);
  assert.match(feed.body, /<g:image_link>https:\/\/img\.catmandog\.es\/assets\/acana-puppy-small-breed-6kg\.webp<\/g:image_link>/u);
});

test('Merchant GTIN is tied to the exact variant, including database-only products', async () => {
  const productId = 'cmd-source-f025a9dbc9d479c7';
  const base = { ...stocked, product_id: productId, name: 'ACANA Adult Dog', brand: 'ACANA' };
  const response = feedResponse();
  await serveMerchantFeed({ method: 'GET' }, response, '/google-products.xml', dbWith([
    { ...base, variant_id: 'cmd-source-sku-056ca5c0a341fff1', label: '6 кг' },
    { ...base, variant_id: 'acana-adult-dog-11-4kg', label: '11,4 кг' },
    { ...base, variant_id: 'test-unverified-format', label: '2 кг' }
  ]));
  const items = [...response.body.matchAll(/<item>(.*?)<\/item>/gu)].map(match => match[1]);
  assert.equal(items.length, 2);
  assert.match(items[0], /<g:gtin>064992525606<\/g:gtin>/u);
  assert.match(items[1], /<g:gtin>064992525118<\/g:gtin>/u);
  assert.doesNotMatch(response.body, /test-unverified-format/u);
});

test('newly released stock pages have substantive Spanish names and descriptions', () => {
  assert.equal(Object.keys(stockSeoCopy).length, 39);
  for (const [id, copy] of Object.entries(stockSeoCopy)) {
    assert.equal(seoProductForId(id)?.indexable, true, id);
    assert.ok(copy.name.length > 8, id);
    assert.ok(copy.description.length >= 110, id);
    assert.doesNotMatch(`${copy.name} ${copy.description}`, /[А-Яа-яЁё]/u, id);
  }
});

test('stock variant labels in Spanish feed do not retain Russian colors, units or pack notes', () => {
  const labels=['Размер L','Для небольших животных','8,5 × 4,5 × 6 см',
    '350 г · около 10 штук','Серый','2 шт - 6 × 5 × 3 см','Голубой','Коричневый',
    'Белый','3 фильтра','300 мл','8 л','Антрацит · T1 · 52 × 52 × 13 см',
    'Бежевый · T2 · 65 × 65 × 13 см','Зелёный чай · 6 л','Лаванда · 6 л'];
  for(const label of labels) assert.doesNotMatch(spanishVariantLabel(label), /[А-Яа-яЁё]/u, label);
  assert.equal(spanishVariantLabel('350 г · около 10 штук'),'350 g · aprox. 10 uds.');
});

test('Russian Merchant feed localizes copy and URLs for the same sellable variants', async () => {
  const db = dbWith([
    { ...stocked, category: 'Лакомства', package_weight_kg: '0.056' },
    { ...stocked, variant_id: 'orijen-original-340g', product_id: 'orijen-original',
      category: 'Корм', pet: 'cat', food_type: 'dry', label: '340 г', package_weight_kg: '0.34' },
    { ...stocked, variant_id: 'out-of-stock', stock_quantity: 0 }
  ]);
  const spanish = feedResponse();
  const russian = feedResponse();
  await serveMerchantFeed({ method: 'GET' }, spanish, '/google-products.xml', db);
  await serveMerchantFeed({ method: 'GET' }, russian, '/google-products-ru.xml', db);
  assert.equal(russian.status, 200);
  assert.match(russian.body, /<title>CatManDog - товары для заказа онлайн<\/title>/u);
  assert.match(russian.body, /<g:content>Сухой корм для кошек Orijen Original Cat - 340 г<\/g:content>/u);
  assert.match(russian.body, /<g:content>Кремовое лакомство для кошек Churu - тунец - 4 тюбика × 14 г<\/g:content>/u);
  assert.match(russian.body, /<g:structured_description>.*?<g:content>[^<]*[а-яё][^<]*<\/g:content>/iu);
  assert.equal((russian.body.match(/<item>/gu) || []).length, 2);
  assert.deepEqual(
    [...russian.body.matchAll(/<link>(https:\/\/catmandog\.es\/ru\/producto[^<]+)<\/link>/gu)].map(match => match[1].replace('/ru/', '/')),
    [...spanish.body.matchAll(/<link>(https:\/\/catmandog\.es\/producto[^<]+)<\/link>/gu)].map(match => match[1])
  );
  const sharedFields = /<g:(id|gtin|image_link|availability|price|condition|brand|item_group_id|unit_pricing_measure|unit_pricing_base_measure)>[^<]*<\/g:\1>/gu;
  assert.deepEqual(russian.body.match(sharedFields), spanish.body.match(sharedFields));
});

test('Ukrainian Merchant feed keeps submitted facts and localizes product copy and destination', async () => {
  const db = dbWith([
    { ...stocked, category: 'Лакомства', package_weight_kg: '0.056' },
    { ...stocked, variant_id: 'orijen-original-340g', product_id: 'orijen-original',
      category: 'Корм', pet: 'cat', food_type: 'dry', label: '340 г', package_weight_kg: '0.34' }
  ]);
  const spanish = feedResponse();
  const ukrainian = feedResponse();
  await serveMerchantFeed({ method: 'GET' }, spanish, '/google-products.xml', db);
  await serveMerchantFeed({ method: 'GET' }, ukrainian, '/google-products-uk.xml', db);
  assert.equal(ukrainian.status, 200);
  assert.match(ukrainian.body, /<title>CatManDog - товари для замовлення онлайн<\/title>/u);
  assert.match(ukrainian.body, /<g:content>Сухий корм для котів Orijen Original Cat - 340 г<\/g:content>/u);
  assert.match(ukrainian.body, /<g:content>Кремові ласощі для котів Churu - тунець - 4 тюбики × 14 г<\/g:content>/u);
  assert.match(ukrainian.body, /<g:structured_description>.*?<g:content>[^<]*[іїєґ]/iu);
  assert.deepEqual(
    [...ukrainian.body.matchAll(/<link>(https:\/\/catmandog\.es\/uk\/producto[^<]+)<\/link>/gu)].map(match => match[1].replace('/uk/', '/')),
    [...spanish.body.matchAll(/<link>(https:\/\/catmandog\.es\/producto[^<]+)<\/link>/gu)].map(match => match[1])
  );
  const sharedFields = /<g:(id|gtin|image_link|availability|price|condition|brand|item_group_id|unit_pricing_measure|unit_pricing_base_measure)>[^<]*<\/g:\1>/gu;
  assert.deepEqual(ukrainian.body.match(sharedFields), spanish.body.match(sharedFields));
});


test('approved delivery is shown in all feeds and on the exact landing page without granting pickup', async () => {
  const productId = 'leonardo-wet-pulled-beef';
  const accepted = { ...stocked, product_id: productId, variant_id: 'leonardo-wet-pulled-beef-70g',
    availability: 'source_on_demand', stock_quantity: 0, label: '70 г', brand: 'Leonardo' };
  const draft = { ...accepted, product_id: 'yagu-beti', variant_id: 'yagu-1128224' };
  const soldOut = { ...accepted, variant_id: 'leonardo-wet-pulled-chicken-70g', sale_status: 'unavailable' };
  const preorder = { ...accepted, variant_id: 'leonardo-wet-pulled-lamb-70g', sale_status: 'preorder' };
  const db = dbWith([accepted, draft, soldOut, preorder]);
  const rows = await catalogSnapshot(db);
  assert.equal(rows[0].pickup_available, false);
  assert.equal(rows[0].merchant_availability, 'in_stock');
  assert.equal(rows[1].orderable, true);
  assert.equal(rows[1].merchant_availability, null);
  for (const suffix of ['', '-ru', '-uk']) {
    const response = feedResponse();
    await serveMerchantFeed({method: 'GET'}, response, `/google-products${suffix}.xml`, db);
    assert.deepEqual([...response.body.matchAll(/<g:id>([^<]+)<\/g:id>/gu)].map(match => match[1]), [accepted.variant_id]);
    assert.match(response.body, /<g:gtin>4002633756503<\/g:gtin>/u);
    assert.match(response.body, /<g:availability>in_stock<\/g:availability>/u);
  }
  const html = await seoDocument(seoProductForId(productId).path, db, accepted.variant_id);
  const json = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/u)[1]);
  assert.equal(json.offers.availability, 'https://schema.org/InStock');
  assert.match(html, /class="detail-price">[\d,]+\s*€<\/div>\s*<p class="product-seo-offer">València · 2–3 días laborables · España peninsular · 2–5 días laborables<\/p>/u);
});

test('physical stock does not override sale status or become a Merchant field', async () => {
  const preorderWithStock = { ...stocked, sale_status: 'preorder' };
  const stoppedWithStock = { ...stocked, sale_status: 'unavailable' };
  const fullyReserved = { ...stocked, reserved_quantity: stocked.stock_quantity };
  for (const variant of [preorderWithStock, stoppedWithStock, fullyReserved]) {
    const db = dbWith([variant]);
    const [row] = await catalogSnapshot(db);
    assert.equal(row.pickup_available, false);
    assert.equal(row.merchant_availability, variant === fullyReserved ? 'in_stock' : null);
    const response = feedResponse();
    await serveMerchantFeed({method: 'GET'}, response, '/google-products.xml', db);
    if (variant === fullyReserved) assert.match(response.body, /<g:availability>in_stock/u);
    else assert.doesNotMatch(response.body, /<item>|<g:availability>/u);
  }
  const response = feedResponse();
  await serveMerchantFeed({method: 'GET'}, response, '/google-products.xml', dbWith([stocked]));
  assert.match(response.body, /<g:availability>in_stock<\/g:availability>/u);
  assert.doesNotMatch(response.body, /pickup_available/u);
});

test('unavailable SKU remains a storefront page but leaves indexing and Merchant', async () => {
  const product = seoProductForId(stocked.product_id);
  const stopped = { ...stocked, sale_status: 'unavailable' };
  const sibling = { ...stocked, variant_id: 'purchasable-sibling' };
  for (const prefix of ['', '/ru', '/uk']) {
    const path = prefix + product.path;
    const variantUrl = path + '?variant=' + stopped.variant_id;
    const response = feedResponse();
    await serveSeo({ method: 'GET', url: variantUrl }, response, path, dbWith([stopped, sibling]));
    assert.equal(response.status, 200);
    assert.equal(response.headers['X-Robots-Tag'], 'noindex');
    assert.match(response.body, /<meta name="robots" content="noindex,follow">/u);
    assert.doesNotMatch(response.body, /schema.org\/InStock/u);
    const family = feedResponse();
    await serveSeo({ method: 'GET', url: path }, family, path, dbWith([stopped, sibling]));
    assert.equal(family.headers['X-Robots-Tag'], undefined);
  }
  for (const liveRows of [[stopped], [stopped, sibling]]) {
    const sitemap = feedResponse();
    await serveSeo({ method: 'GET', url: '/sitemap.xml' }, sitemap, '/sitemap.xml', dbWith(liveRows));
    for (const prefix of ['', '/ru', '/uk']) {
      assert.equal(sitemap.body.includes('<loc>https://catmandog.es' + prefix + product.path + '</loc>'), liveRows.length > 1);
    }
    assert.ok(sitemap.body.includes('<loc>https://catmandog.es/catalogo'));
  }
});

test('selling the last physical unit turns off pickup without losing Merchant delivery', async () => {
  const sold = { ...stocked, availability: 'source_on_demand', stock_quantity: 0 };
  for (const [variant, pickup] of [[{ ...stocked, stock_quantity: 1 }, true], [sold, false]]) {
    const db = dbWith([variant]);
    const [row] = await catalogSnapshot(db);
    assert.equal(row.delivery_available, true);
    assert.equal(row.pickup_available, pickup);
    assert.equal(row.merchant_availability, 'in_stock');
    const feed = feedResponse();
    await serveMerchantFeed({method: 'GET'}, feed, '/google-products.xml', db);
    assert.match(feed.body, /<g:availability>in_stock<\/g:availability>/u);
  }
});

test('Merchant describes one exact pack and does not change commercial fields or the landing page', async () => {
  const catFood = { ...stocked, variant_id: 'acana-homestead-1800g', product_id: 'acana-homestead',
    name: 'Acana Homestead Harvest', category: 'Корм', pet: 'cat', food_type: 'dry', label: '1,8 кг' };
  const tuna = { ...stocked, label: '4 × 14 г', category: 'Лакомства', pet: 'cat' };
  const otherFood = { ...catFood, variant_id: 'orijen-original-340g', product_id: 'orijen-original',
    name: 'Orijen Original Cat', label: '340 г' };
  const db = dbWith([catFood, tuna, otherFood, { ...tuna, variant_id: 'unapproved-single-stick', label: '14 г' }]);
  for (const suffix of ['', '-ru', '-uk']) {
    const response = feedResponse();
    await serveMerchantFeed({method: 'GET'}, response, '/google-products' + suffix + '.xml', db);
    const items = itemsById(response.body);
    assert.deepEqual([...items.keys()].sort(), [catFood.variant_id, tuna.variant_id, otherFood.variant_id].sort());
    const churu = items.get(tuna.variant_id);
    assert.match(churu, /<g:gtin>8859387700674<\/g:gtin>/u);
    assert.match(churu, /<g:price>3\.29 EUR<\/g:price>/u);
    assert.match(churu, /<g:availability>in_stock<\/g:availability>/u);
    assert.match(churu, /<g:unit_pricing_measure>56g<\/g:unit_pricing_measure>/u);
    assert.doesNotMatch(churu, /caja|короб|un tubo|один тюбик/iu);
    assert.match(items.get(otherFood.variant_id), /<g:product_type>[^<]+<\/g:product_type>/u);
    assert.match(items.get(otherFood.variant_id), /340 (?:g|г)/u);
    if (!suffix) {
      assert.match(churu, /Gatos &gt; Premios y snacks &gt; Snacks cremosos/u);
      assert.match(items.get(catFood.variant_id), /Pienso para gatos adultos ACANA Homestead Harvest, 1,8 kg/u);
      assert.match(items.get(catFood.variant_id), /Gatos &gt; Alimentación &gt; Pienso seco/u);
    } else {
      assert.match(churu, /<g:product_type>[^<]+<\/g:product_type>/u);
      assert.match(churu, /4 ст[иі]ка?и? по 14 г/u);
    }
  }
  const html = await seoDocument(seoProductForId(catFood.product_id).path, db, catFood.variant_id);
  assert.match(html, /<h1>ACANA Homestead Harvest - pienso para gatos<\/h1>/iu);
  assert.doesNotMatch(html, /Pienso para gatos adultos ACANA Homestead Harvest, 1,8 kg/u);
});

test('Merchant keeps actual colors, sizes and scents separate in all three feed languages', async () => {
  const row = (variant_id, product_id, label, category) => ({ ...stocked,
    variant_id, product_id, label, category, pet: 'dog' });
  const a = row('yagu-7516254-studio', 'yagu-duvo-cotton-bone-xs', 'Голубой', 'Игрушки и аксессуары');
  const b = row('yagu-7516245-studio', a.product_id, 'Коричневый', a.category);
  const c = row('yagu-1128036', 'yagu-donut-pana', 'Бежевый · T2 · 65 × 65 × 15 см', a.category);
  const scent = row('cat-litter-yommy-tofu-verde-6l-pack', 'cat-litter-yommy-tofu-lavanda-6l', 'Зелёный чай · 6 л', 'Наполнитель');
  const scent2 = {...scent, variant_id: 'cat-litter-yommy-tofu-lavanda-6l-pack', label: 'Лаванда · 6 л'};
  for (const [suffix, colors] of [['', ['Azul', 'Marrón', 'Beige']], ['-ru', ['Голубой','Коричневый','Бежевый']], ['-uk',['Блакитний','Коричневий','Бежевий']]]) {
    const response = feedResponse();
    await serveMerchantFeed({method: 'GET'}, response, '/google-products' + suffix + '.xml',
      dbWith([a, b, c, {...c, variant_id: 'unapproved-bed'}, scent, scent2]));
    const items = itemsById(response.body);
    for (const [index, v] of [a, b, c].entries()) {
      const item = items.get(v.variant_id);
      assert.ok(item.includes('<g:color>' + colors[index] + '</g:color>'));
      assert.ok(item.includes('<g:item_group_id>' + v.product_id + '</g:item_group_id>'));
      if (v === c) assert.match(item, /<g:size>T2 · 65 × 65 × 15 [^<]+<\/g:size>/u);
      else assert.doesNotMatch(item, /<g:size>/u);
    }
    for (const v of [scent, scent2]) {
      const item = items.get(v.variant_id);
      assert.match(item, /<g:size>6 [Lл]<\/g:size>/u);
      assert.doesNotMatch(item, /<g:color>/u);
      assert.match(item, /<g:item_group_id>cat-litter-yommy-tofu-lavanda-6l<\/g:item_group_id>/u);
      assert.match(item, /<g:item_group_title>[^<]+<\/g:item_group_title>/u);
      assert.match(item, /<g:variant_option><g:name>(?:aroma|аромат)<\/g:name><g:value>[^<]+<\/g:value><\/g:variant_option>/u);
      assert.match(item, /<g:unit_pricing_measure>6l<\/g:unit_pricing_measure>/u);
    }
  }
});

test('Merchant keeps catalogue-size alternatives and pickup claims out of exact offers', async () => {
  const cases = [
    { ...stocked, variant_id: 'leonardo-wet-quality-duck-200g', product_id: 'leonardo-wet-quality-duck',
      name: 'Leonardo Quality Selection Duck', brand: 'Leonardo', category: 'Корм', pet: 'cat',
      food_type: 'wet', label: '200 г' },
    { ...stocked, variant_id: 'leonardo-wet-pure-chicken-85g', product_id: 'leonardo-wet-pure-chicken',
      name: 'Leonardo Finest Selection Pure Chicken', brand: 'Leonardo', category: 'Корм', pet: 'cat',
      food_type: 'wet', label: '85 г' },
    { ...stocked, variant_id: 'cat-litter-uniko-tofu-6l-pack', product_id: 'cat-litter-uniko-tofu-18l',
      name: 'Uniko Tofu', brand: 'Uniko', category: 'Наполнитель', pet: 'cat', label: '6 л' }
  ];
  for (const suffix of ['', '-ru', '-uk']) {
    const response = feedResponse();
    await serveMerchantFeed({method: 'GET'}, response, '/google-products' + suffix + '.xml', dbWith(cases));
    const items = itemsById(response.body);
    assert.equal(items.size, 3);
    const description = id => items.get(id).match(/<g:structured_description>[^]*?<g:content>([^<]+)<\/g:content>/u)[1];
    assert.match(description(cases[0].variant_id), /200 [gг]/u);
    assert.doesNotMatch(description(cases[0].variant_id), /[48]00 [gг]/u);
    assert.match(description(cases[2].variant_id), /6 [Lл]/u);
    assert.doesNotMatch(description(cases[2].variant_id), /18 [Lл]|двох розмірах|двух размерах/iu);
    if (!suffix) assert.doesNotMatch(description(cases[1].variant_id), /recogerse|recogida/iu);
  }
});

test('Angelpet bags are three separate retail packs in each feed', async () => {
  const packs = [
    ['cmd-market-050', 3, 179, '8435335646890'],
    ['cmd-market-angelpet-8', 8, 449, '8435335646876'],
    ['cmd-market-049', 16, 849, '8435335646883']
  ];
  const rows = packs.map(([id, n, cents]) => ({ ...stocked, product_id:id, variant_id:id,
    brand:'Angelpet', category:'Уход', pet:'dog', label:n === 3 ? '3 рулона × 15 пакетов' : n + ' рулонов × 15 пакетов',
    source_price_cents:cents, price_override_cents:cents, source_orderable:true,
    image_path:'https://img.catmandog.es/assets/market/' + (n === 16 ? '2026-12-01/test-049.webp' : 'angelpet-2026-12-13/' + n + '-rolls-studio-v1.webp')
  }));
  for (const [suffix, word] of [['','bolsas'], ['-ru','пакетов'], ['-uk','пакетів']]) {
    const response = feedResponse();
    await serveMerchantFeed({method:'GET'},response,'/google-products'+suffix+'.xml',dbWith(rows));
    const items = itemsById(response.body);
    assert.equal(items.size, 3);
    for (const [id,n,cents,ean] of packs) {
      const item = items.get(id);
      assert.ok(item.includes('<g:gtin>'+ean+'</g:gtin>'));
      assert.ok(item.includes((cents/100).toFixed(2)+' EUR'));
      assert.ok(item.includes(n*15+' '+word));
      assert.ok(item.includes('merchant/angelpet-2026-12-13/'+n+'-rolls.webp'));
      assert.ok(item.includes('variant='+id));
      assert.doesNotMatch(item, /<g:item_group_id>/);
    }
  }
});

test('Merchant price and sale_price match the live offer for the exact SKU in all feeds', async () => {
  for (const suffix of ['', '-ru', '-uk']) {
    for (const percent of [10, 0, null]) {
      const response = feedResponse();
      await serveMerchantFeed({method:'GET'}, response, '/google-products'+suffix+'.xml',
        dbWith([{...stocked, offer_percent:percent}]));
      const item = itemsById(response.body).get(stocked.variant_id);
      assert.ok(item.includes('<g:price>3.29 EUR</g:price>'));
      if (percent) assert.ok(item.includes('<g:sale_price>2.96 EUR</g:sale_price>'));
      else assert.doesNotMatch(item, /g:sale_price/);
      assert.doesNotMatch(item, /g:promotion_id|sale_price_effective_date/);
    }
  }
});

test('Merchant quotes one unit at checkout rates and does not advertise an overweight unit', async () => {
  for (const [kg, cost] of [[null,'9.99'],[20,'9.99'],[20.001,'14.99'],[32,'14.99'],[32.001,null]]) {
    const response = feedResponse();
    await serveMerchantFeed({method:'GET'}, response, '/google-products.xml',
      dbWith([{...stocked,package_weight_kg:kg}]));
    const item = itemsById(response.body).get(stocked.variant_id);
    if (!cost) { assert.equal(item,undefined); continue; }
    assert.ok(item.includes('<g:shipping><g:country>ES</g:country><g:price>'+cost+' EUR</g:price>'));
    assert.ok(item.includes('<g:handling_cutoff_time>1700</g:handling_cutoff_time>'));
    assert.ok(item.includes('<g:max_transit_time>8</g:max_transit_time>'));
    assert.doesNotMatch(item,/g:postal_code/);
  }
});

test('stock-only Merchant offers require free inventory in every language', async () => {
  const cases = [
    ['rc-training-treats-110g','rc-training-treats-110g','3182551063714'],
    ['rc-sphynx-adult-2kg','rc-sphynx-adult','3182550758840'],
    ['acana-homestead-4500g','acana-homestead','064992714376'],
    ['yagu-M0295-studio','yagu-M0295-studio',null]
  ];
  for (const suffix of ['', '-ru', '-uk']) {
    for (const free of [true, false]) {
      const rows = cases.map(([variant_id, product_id]) => ({ ...stocked, variant_id, product_id,
        stock_quantity: 2, reserved_quantity: 1, committed_quantity: free ? 0 : 1 }));
      const response = feedResponse();
      await serveMerchantFeed({method:'GET'}, response, '/google-products'+suffix+'.xml', dbWith(rows));
      const items = itemsById(response.body);
      for (const [id,,gtin] of cases) {
        assert.equal(items.has(id), free, id);
        if (free && gtin) assert.ok(items.get(id).includes('<g:gtin>'+gtin+'</g:gtin>'), id);
      }
    }
  }
});

test('scheduled stock offers include the exact Merchant UTC range',async()=>{
  for (const suffix of ['', '-ru','-uk']) {
    const response=feedResponse();
    await serveMerchantFeed({method:'GET'},response,'/google-products'+suffix+'.xml',
      dbWith([{...stocked,offer_percent:7,offer_start:'2020-01-01T01:00+01:00',offer_end:'2099-01-01T00:00Z'}]));
    assert.ok(itemsById(response.body).get(stocked.variant_id).includes('<g:sale_price_effective_date>2020-01-01T00:00Z/2099-01-01T00:00Z</g:sale_price_effective_date>'));
  }
});

test('English Merchant feed preserves the Spanish SKU, price, shipping and variant link', async () => {
  const feeds = [];
  for (const path of ['/google-products.xml','/google-products-en.xml']) {
    const response = feedResponse();
    await serveMerchantFeed({method:'GET'},response,path,dbWith([stocked]));
    const item = itemsById(response.body).get(stocked.variant_id);
    assert.ok(item);
    feeds.push(item);
  }
  for (const tag of ['price','shipping','availability','gtin']) {
    const extract = xml => xml.match(new RegExp('<g:' + tag + '>.*?</g:' + tag + '>','u'))?.[0];
    assert.ok(extract(feeds[0]), tag);
    assert.equal(extract(feeds[0]), extract(feeds[1]));
  }
  assert.match(feeds[1],/catmandog\.es\/en\/producto\/.*\?variant=tc-4e50c58957-reference-pack/u);
  assert.match(feeds[1],/tuna.*56 g/u);
  assert.doesNotMatch(feeds[1],/[а-яіїє]|undefined/iu);
});

test('all feed languages include only reviewed, distinct gallery photos for the exact offer', async () => {
  const { products } = await import('../data.js');
  const ids = ['cmd-gift-box-mix', 'cmd-gift-box-churu-12'];
  const gifts = ids.map(id => {
    const p = products.find(product => product.id === id);
    return {...stocked, product_id:id, variant_id:id, brand:'CatManDog', name:p.name,
      image_path:p.image.src, label:''};
  });
  for (const suffix of ['', '-ru', '-uk', '-en']) {
    const response = feedResponse();
    await serveMerchantFeed({method:'GET'},response,`/google-products${suffix}.xml`,{query:sql=>sql.includes("FROM gift_box_stock") ? {rows:[{remaining:4}]} : dbWith([...gifts,stocked]).query(sql)});
    const items = itemsById(response.body);
    for(const [id,count] of [[ids[0],3],[ids[1],1],[stocked.variant_id,0]]) {
      const offer = items.get(id);
      assert.ok(offer,id);
      const urls = [...offer.matchAll(/<g:additional_image_link>(.*?)<\/g:additional_image_link>/g)].map(m=>m[1]);
      assert.equal(urls.length,count);
      assert.equal(new Set(urls).size,count);
      for(const url of urls) {
        assert.ok(url.startsWith('https://catmandog.es/media/gift-box-'));
        assert.ok(!offer.includes(`<g:image_link>${url}</g:image_link>`));
        assert.ok(url.includes(id===ids[0] ? '/mixed-' : '/churu-'));
      }
    }
  }
});
