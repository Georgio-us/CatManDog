import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { catalogProducts } from '../data.js';
import { englishHeadings } from '../locales/catalog-headings-en.js';
import { translateEnglish } from '../locales/english.js';
import { deliveryText } from '../delivery-display.js';
import { checkoutEstimate } from '../checkout-estimate.js';
import { deliveryConfirmation } from '../delivery-confirmation.js';
import { localizedProductCopy } from '../server/storefront-language.js';
import { seoDocument } from '../server/seo.js';
import { queryIntent } from '../search-query.js';
import { completions, giftSearch } from '../search-completions.js';
import { storefrontNavigationHref } from '../storefront-language-routes.js';
import { consentCopy } from '../analytics-consent.js';
import { reviewCopy } from '../product-reviews.js';
import { sendOrderConfirmation } from '../server/email.js';

const untranslated = /[а-яёіїєґ]|\bundefined\b|\[object Object\]|\b(?:gatos|perros|envío|entrega|ofertas|península|días laborables)\b/iu;

test('English product headings and details cover every catalogue family', () => {
  for (const product of catalogProducts) {
    assert.ok(englishHeadings[product.id]?.trim(), product.id);
    const copy = localizedProductCopy(product, 'en');
    for (const line of [englishHeadings[product.id], copy.name, copy.description, ...copy.details || []]) {
      assert.ok(line?.trim(), product.id);
      assert.doesNotMatch(line, untranslated, product.id + ' ' + line);
    }
  }
});

test('English dynamic labels and consent remain readable', () => {
  assert.equal(translateEnglish('Показано 24 из 400'), 'Showing 24 of 400');
  assert.equal(translateEnglish('Uniko · 6 л · 2 варианта'), 'Uniko · 6 L · 2 options');
  assert.equal(translateEnglish('€1,234.50'), '€1,234.50');
  assert.equal(consentCopy('en').reject, 'Decline');
  assert.deepEqual(Object.keys(reviewCopy.en).sort(), Object.keys(reviewCopy.es).sort());
});

test('English catalogue intent understands species, format, fountains, trays and price caps', () => {
  const cat = { pet:'cat', category:'Корм', foodType:'dry' };
  const food = queryIntent('dry cat food under €50');
  assert.equal(food.maxPrice, 50);
  assert.ok(food.accepts(cat));
  assert.ok(!food.accepts({ ...cat, pet:'dog' }));
  assert.ok(!food.accepts({ ...cat, foodType:'wet' }));
  assert.ok(queryIntent('cat litter box').accepts({pet:'cat'}, 'trays'));
  assert.ok(!queryIntent('cat litter box').accepts({pet:'dog'}, 'trays'));
  assert.ok(queryIntent('water fountains').accepts({ name:'Fountain' }, 'drinkers'));
  assert.ok(!queryIntent('water fountains').accepts({ name:'Filter' }, 'drinkers'));
  assert.ok(completions('kitt','en',()=>true).includes('Kitten food'));
  assert.equal(giftSearch('gifts for dogs','en').href,'/regalos#perros');
});

test('English delivery preserves the Valencia cutoff, national tariff and local date format', () => {
  const before = new Date('2026-12-23T15:59:00Z');
  const after = new Date('2026-12-23T16:00:00Z');
  assert.equal(deliveryText('en','badge',before),'Delivery today · Valencia');
  assert.equal(deliveryText('en','badge',after),'Delivery tomorrow · Valencia');
  const item = {productId:'food', variantId:'p', variant:'10 kg', name:'Food', price:25, qty:3, pickupAvailable:true, saleStatus:'available'};
  for (const postcode of ['28001','07001','35001','51001','52001']) {
    const result = checkoutEstimate([item],null,{deliveryRegion:'national',postcode},
      {language:'en', escape:String, localArea:'Valencia', ready:new Set(['p']), now:before});
    assert.equal(result.cents,1499);
    assert.doesNotMatch(result.label + result.timing, untranslated);
  }
  assert.match(deliveryConfirmation({businessWindow:{from:'2026-12-21',to:'2026-12-24'}},'en').value,/21.*24 December/);
});

test('English canonical pages, product options and legal links keep the locale', async () => {
  for (const path of ['/en/','/en/catalogo','/en/catalogo/gatos/arena','/en/regalos','/en/producto/acana-first-feast','/en/journal']) {
    const html = await seoDocument(path);
    assert.match(html, /<html lang="en"/);
    assert.ok(html.includes('rel="canonical" href="https://catmandog.es' + path + '"'),path);
    for (const lang of ['en','es','ru','uk']) assert.ok(html.includes('hreflang="' + lang + '"'), path);
    const content = html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gu,'').replace(/<[^>]*>/gu,' ').replace(/Русский|Українська|УКР/gu,'');
    assert.doesNotMatch(content, untranslated);
  }
  assert.equal(storefrontNavigationHref('/ru/producto/a?variant=abc#details','en'),'/en/producto/a?variant=abc#details');
  for (const section of ['legal','privacy','purchase-terms']) {
    const target = '/' + section + '-en.html';
    assert.equal(storefrontNavigationHref('/' + section + '-es.html','en'),target);
    for (const suffix of ['','-es','-uk','-en']) {
      const file = await readFile(new URL('../' + section + suffix + '.html', import.meta.url),'utf8');
      assert.ok(file.includes('hreflang="en" href="https://catmandog.es' + target + '"'));
    }
  }
});

test('English order email uses the English terms, product and account link without changing the order', async () => {
  const item = Object.freeze({name:'Корм', product_id:'acana-first-feast', variant_label:'1,8 кг', quantity:1, unit_price_cents:2036});
  const order = {number:'CMD-test', locale:'en', email:'test@example.com', subtotal_cents:2036, delivery_cents:499, discount_cents:0, total_cents:2535, delivery_address:{city:'Valencia'}, delivery_preference:{mode:'local'}};
  const prior = process.env;
  try {
    process.env = {...prior, PUBLIC_BASE_URL:'https://catmandog.es',RESEND_API_KEY:'test',RESEND_FROM:'test@example.com'};
    let payload;
    await sendOrderConfirmation(order,[item],async (_,request) => { payload=JSON.parse(request.body); return {ok:true}; });
    assert.match(payload.html,/purchase-terms-en.html/);
    assert.match(payload.html,/en\/#\/account\/orders/);
    assert.match(payload.text,/ACANA First Feast/);
    assert.match(payload.text,/€25\.35/);
    assert.doesNotMatch(payload.text,untranslated);
  } finally { process.env = prior; }
});

test('English food descriptions preserve the original product line and recipe', () => {
  let checked = 0;
  for (const product of catalogProducts) {
    const match = product.description?.match(/^(?:Сухой|Влажный) корм для кошек ((?:Hill|Advance)[^а-я]+?)(?: - в соусе)?$/u);
    if (!match) continue;
    const {description} = localizedProductCopy(product, 'en');
    assert.ok(description.includes(match[1]), product.id + ' ' + description);
    checked++;
  }
  assert.ok(checked > 50);
});

test('English descriptions retain Latin product and recipe names from the original catalogue', () => {
  for (const product of catalogProducts) {
    // Atelier summaries are assembled from model parameters in a separate template.
    if (product.brand === 'Cat’s Atelier') continue;
    const sourceWords = product.description?.match(/[a-zA-Z]{4,}/gu) || [];
    const copy = localizedProductCopy(product, 'en').description.toLowerCase();
    for (const word of sourceWords) {
      assert.ok(copy.includes(word.toLowerCase()), product.id + ' missing ' + word);
    }
  }
});

test('Product actions and variants use the same language as the page', async () => {
  const { productCardLabel, productImageAlt } = await import('../product-card-labels.js');
  const expected = {
    en: 'Add to basket: Yommy Tofu Green tea · 6 l',
    es: 'Añadir a la cesta: Yommy Tofu Té verde · 6 l',
    uk: 'Додати до кошика: Yommy Tofu Зелений чай · 6 л',
    ru: 'Добавить в корзину: Yommy Tofu Зелёный чай · 6 л'
  };
  for (const [lang, text] of Object.entries(expected)) {
    assert.equal(productCardLabel('Добавить в корзину', 'Yommy Tofu', 'Зелёный чай · 6 л', lang), text);
  }
  assert.equal(productImageAlt({alt: {ru: 'Корм', en: 'Food'}}, 'en'), 'Food');
  for (const p of catalogProducts) {
    for (const image of [p.image, ...p.gallery || [], ...(p.variants || []).map(v => v.image)]) {
      assert.doesNotMatch(productImageAlt(image, 'en'), /[а-яіїєё]|\b(pollo|con|para|perros|gatos)\b/iu, p.id);
    }
  }
});

test('English gift options and saved trip progress are localised', async () => {
  const { dogLabels } = await import('../dog-gifts.js');
  assert.equal(dogLabels('en').boar, 'Chicken and wild boar 100 g');
  assert.equal(dogLabels('en').blue, 'Duvo+ blue bone XS');
  assert.equal(translateEnglish('3 из 7 пунктов готово'), '3 of 7 completed');
});

test('English product descriptions and facts preserve named ingredients', () => {
  const ingredients = {
    сельд: /herring/i, лосос: /salmon/i, куриц: /chicken/i, треск: /cod/i,
    индейк: /turkey/i, говяд: /beef/i, камбал: /flounder|plaice/i, утк: /duck/i,
    перепел: /quail/i, клюкв: /cranberr/i, кролик: /rabbit/i, ягн: /lamb/i,
    хек: /hake/i, свинин: /pork/i, овёс: /oat/i, сардин: /sardine/i,
    яйц: /egg/i, олени: /venison|deer/i, черник: /blueberr|bilberr/i
  };
  for (const p of catalogProducts) {
    const en = localizedProductCopy(p, 'en');
    const pairs = [[p.description, en.description], ...(p.details || []).map((s, i) => [s, en.details[i]])];
    for (const [source, translation] of pairs) {
      for (const [stem, pattern] of Object.entries(ingredients)) {
        if (source?.toLowerCase().includes(stem)) assert.match(translation, pattern, p.id + ' ' + stem);
      }
    }
  }
});
