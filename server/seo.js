import { skuPhotos } from '../sku-photos.js';
import { giftArtwork, giftCopy } from '../gift-collection.js';
import { mainlandRate } from './mainland-rate.js';
import { catalogHeading } from '../catalog-heading.js';
import { deliveryText } from '../delivery-display.js';
import { productLayout } from '../product-layout.js';
import { shopAvailability } from '../storefront-availability.js';
import { offerRow, offersPage, offerSeo } from '../sku-offers.js';
import { defaultVariantId, searchSaleVariant } from '../product-default.js';
import { productBreadcrumbs, productSection, productTrail } from '../product-navigation.js';
import { heyboConfirmationFamilies } from '../heybopet-merchandising.js';
import { renderProductReviews } from '../product-reviews.js';
import { productReviews } from './product-reviews.js';
import { readFile } from 'node:fs/promises';
import { journalArticles, journalCopy, renderJournalArticle, renderJournalList } from '../journal-ui.js';
import { journalLanguages, journalPath, journalRoute, legacyJournalRoute } from '../journal-routes.js';
import { products, catalogProducts } from '../data.js';
import { homeShortcutProducts } from '../home-shortcuts.js';
import { esProductText } from '../locales/product-es.js';
import { esDetails } from '../locales/details-es.js';
import { editorialEs } from '../locales/editorial-translations.js';
import { churuFormatsEs } from '../locales/churu-formats.js';
import { catsAtelierEs } from '../locales/cats-atelier.js';
import { marketApproximateSizeNote, marketEs } from '../locales/market-products.js';
import { atelierDescription } from '../atelier-description.js';
import { churuDogEs } from '../locales/churu-dog.js';
import { yaguExpansionEs } from '../locales/yagu-expansion.js';
import { yaguToyExpansionEs } from '../locales/yagu-toy-expansion.js';
import { yaguBasketEs } from '../locales/yagu-basket.js';
import { yaguChewTestEs } from '../locales/yagu-chew-test.js';
import { customerFacts, orderedVariants } from '../product-content.js';
import { seoCategories, seoCategoryForPath } from '../seo-categories.js';
import { isRetiredProductPath, seoProducts, seoProductForPath, seoProductForId } from '../seo-products.js';
import { catFoodAssortment, catFoodPage, renderCatFoodListingCard, renderCatFoodPage } from '../cat-food-storefront.js';
import { accessoryPage, accessoryFooterLinks, renderAccessoryPage } from '../accessory-storefronts.js';
import { commercialFoodAssortment, commercialFoodPage, footerShoppingLinks, renderCommercialFoodPage } from '../commercial-food-storefronts.js';
import { litterDeliveryNotice } from '../delivery-page.js';
import { seoPickForPath } from '../seo-picks.js';
import { catalogSnapshot, storefrontCatalogRows } from './catalog.js';
import { listingProducts, renderCatalogFirstPage } from './catalog-page.js';
import { merchantGtin } from './merchant-gtin.js';
import { merchantCopyOverrides, merchantUkrainianFoodDescriptions } from './merchant-copy.js';
import { merchantVariantAttributes } from './merchant-variant-attributes.js';
import { es } from '../locales/es.js';
import { intlLocale } from '../locale.js';
import { storefrontHref, storefrontRoute } from '../storefront-language-routes.js';
import { homeSeoCopy } from '../home-seo-copy.js';
import { storefrontPageCopy } from '../storefront-language-copy.js';
import { languageAlternates, localizedProductCopy, localizedShell, localizedText } from './storefront-language.js';

const origin = 'https://catmandog.es';
const shell = new URL('../index.html', import.meta.url);
const sitemapFile = new URL('../sitemap.xml', import.meta.url);
const escapeHtml = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const escapeXml = escapeHtml;
function generatedMerchantText(attribute, text) {
  return `<g:structured_${attribute}><g:digital_source_type>trained_algorithmic_media</g:digital_source_type><g:content>${escapeXml(text)}</g:content></g:structured_${attribute}>`;
}
const safeJson = value => JSON.stringify(value).replace(/</gu, '\\u003c');
const searchListingVariant = (product, row) => !row.storefront_hidden && (product?.searchListingWithoutPurchase || searchSaleVariant(row));
const merchantShipping = row => mainlandRate([{ productId: row.product_id, variantId: row.variant_id, qty: 1 }], [row], false);
const merchantVariant = row => row?.merchant_availability === 'in_stock' &&
  !heyboConfirmationFamilies.has(row.product_id);
const retailGtin = (product, variantId) => {
  if (product.giftBoxType) return '';
  const variant = product.variants?.find(item => item.id === variantId);
  return merchantGtin(variantId, (variant || (product.id === variantId ? product : null))?.ean);
};
const productImage = (product, row) => row?.variant_image_path || row?.image_path ||
  product?.image?.src || (typeof product?.image === 'string' ? product.image : '');
const absoluteImage = image => {
  if (!image) return '';
  try {
    const url = new URL(image, origin);
    return url.protocol === 'https:' ? url.href : '';
  } catch { return ''; }
};
function additionalImages(id, primary) {
  const links = skuPhotos(id).filter(photo => !photo.hiddenFromGallery)
    .map(photo => absoluteImage(photo.src)).filter(url => url && url !== primary);
  return [...new Set(links)].slice(0, 10);
}
const price = cents => (cents / 100).toFixed(2);
const variantUrl = (path, id) => `${origin}${path}?variant=${encodeURIComponent(id)}`;
export const spanishVariantLabel = label => marketEs[label] || yaguExpansionEs[label] || churuFormatsEs[label] || editorialEs[label] || es[label] || String(label || '')
  .replace(/Зелёный чай/giu, 'Té verde')
  .replace(/Для небольших животных/giu, 'Para animales pequeños')
  .replace(/Размер\s+([A-Z0-9]+)/giu, 'Talla $1')
  .replace(/Антрацит/giu, 'Antracita')
  .replace(/Бежевый цветочный/giu, 'Beige floral')
  .replace(/Зелёный в горошек/giu, 'Verde de lunares')
  .replace(/Тёмно-серый/giu, 'Gris oscuro')
  .replace(/Чёрный/giu, 'Negro')
  .replace(/шея/giu, 'cuello')
  .replace(/^Короб /iu, 'Caja de ')
  .replace(/Бежевый/giu, 'Beige')
  .replace(/Голубой/giu, 'Azul')
  .replace(/Коричневый/giu, 'Marrón')
  .replace(/Серый/giu, 'Gris')
  .replace(/Белый/giu, 'Blanco')
  .replace(/Лаванда/giu, 'Lavanda')
  .replace(/около/giu, 'aprox.')
  .replace(/(\d+)\s*фильтра/giu, '$1 filtros')
  .replace(/(\d+)\s*тюбик(?:а|ов)?/giu, '$1 tubos')
  .replace(/(\d+(?:[,.]\d+)?)\s*кг/gu, '$1 kg')
  .replace(/(\d+(?:[,.]\d+)?)\s*г/gu, '$1 g')
  .replace(/(\d+(?:[,.]\d+)?)\s*см/gu, '$1 cm')
  .replace(/(\d+(?:[,.]\d+)?)\s*мл/gu, '$1 ml')
  .replace(/(\d+(?:[,.]\d+)?)\s*л(?=$|[\s·,])/gu, '$1 L')
  .replace(/(\d+)\s*штук/gu, '$1 uds.')
  .replace(/(\d+)\s*шт\.?/gu, '$1 uds.');

const productDescription = (product, publishedProduct) => publishedProduct.description || product.localized?.es?.description ||
  marketEs[product.description] || catsAtelierEs[product.description] || editorialEs[product.description] || churuDogEs[product.description] || esProductText[product.description] ||
  yaguToyExpansionEs[product.description] || yaguChewTestEs[product.description] || yaguBasketEs[product.description] || yaguExpansionEs[product.description] || product.name;
const productName = product => product.localized?.es?.name || marketEs[product.name] || catsAtelierEs[product.name] || churuFormatsEs[product.name] || editorialEs[product.name] || churuDogEs[product.name] || yaguToyExpansionEs[product.name] || yaguChewTestEs[product.name] || yaguBasketEs[product.name] || yaguExpansionEs[product.name] || esProductText[product.name] || product.name;
const productsById = new Map(products.map(product => [product.id, product]));
const sectionById = new Map(seoProducts.map(entry =>
  [entry.id, productSection(entry, productsById.get(entry.id))]));
const productLinks = categoryPath => seoProducts
  .filter(item => item.indexable && sectionById.get(item.id) === categoryPath)
  .map(item => {
    const product = products.find(entry => entry.id === item.id);
    const name = item.name || (product && productName(product));
    const description = item.description || (product && productDescription(product, item));
    return name && description ? `<a class="article-card" href="${item.path}"><h2>${escapeHtml(name)}</h2><p>${escapeHtml(description)}</p></a>` : '';
  }).join('');

const copyByLanguage = {
  ru: { details: 'О товаре', formats: 'Доступные форматы', catalog: 'Весь каталог',
    listed: 'Товары', available: 'В наличии' },
  uk: { details: 'Про товар', formats: 'Доступні формати', catalog: 'Увесь каталог',
    listed: 'Товари', available: 'У наявності' },
  en: { details: "Product details", formats: "Available options", catalog: "All products",
    listed: "Products available", available: "Available" },
  es: { details: 'Sobre el producto', formats: 'Formatos disponibles', catalog: 'Todo el catálogo',
    listed: 'Productos disponibles', available: 'Disponible' }
};
const publicProduct = (published, rows) => products.find(item => item.id === published.id) ||
  (rows[0] && { id: published.id, name: rows[0].name, brand: rows[0].brand,
    category: rows[0].category, description: rows[0].description, details: rows[0].details,
    image: { src: rows[0].image_path },
    variants: rows.map(row => ({ id: row.variant_id, label: row.label })) });

function localizedListings(items, language) {
  return items.map(item => {
    const product = products.find(entry => entry.id === item.id);
    const copy = product ? localizedProductCopy(product, language) : { name: item.name };
    if (!copy.name) return '';
    return `<a class="article-card" href="${storefrontHref(item.path, language)}"><h2>${escapeHtml(copy.name)}</h2>${copy.description ? `<p>${escapeHtml(copy.description)}</p>` : ''}</a>`;
  }).join('');
}

function storefrontServerCard(row, language, money, single) {
  const product = seoProductForId(row.product_id);
  const href = storefrontHref(product.path, language);
  const label = language === 'es' ? spanishVariantLabel(row.label) : localizedText(row.label || '', language);
  return renderCatFoodListingCard({
    id: row.product_id, sku: row.variant_id, href: single && !row.offerPercent ? href : `${href}?variant=${encodeURIComponent(row.variant_id)}`,
    name: catalogHeading(row.product_id, language, localizedProductCopy({ id: row.product_id, name: row.name }, language).name),
    language, availability: shopAvailability({ id:row.product_id, brand:row.brand }, { ...row, serverSourcingAvailability:row.sourcing_availability }, language),
    label, offerPercent: row.offerPercent, regular: row.offerPercent ? money.format(row.regularPriceCents / 100) : null,
    price: money.format(row.sale_price_cents / 100), image: productImage(null, row)
  });
}

function localizedLanding(pathname, language, category, pick, ui) {
  const input = storefrontPageCopy(pathname, language);
  if (!input) return null;
  const [title, description] = input;
  let links = '';
  let robots;
  if (pick || category) {
    const picks = pick && new Set(homeShortcutProducts(catalogProducts, pick.pet).map(product => product.id));
    links = localizedListings(seoProducts.filter(item => item.indexable &&
      (picks ? picks.has(item.id) : sectionById.get(item.id) === pathname)), language);
    if (category && !category.indexable) robots = 'noindex,follow';
  } else if (pathname === '/recogida') {
    robots = 'noindex,follow';
  }
  const delivery = category?.group === 'litter' ? litterDeliveryNotice(language) : '';
  const catalogLink = category || pick
    ? `<p><a href="${storefrontHref('/catalogo', language)}">${ui.catalog}</a></p>` : '';
  return { title: `${title} | CatManDog`, description, robots,
    content: `<div class="page"><h1 class="page-title">${escapeHtml(title)}</h1><p class="lead">${escapeHtml(description)}</p>${delivery}${catalogLink}<div class="journal-grid">${links}</div></div>` };
}

import { giftBoxProducts } from '../gift-box-products.js';
import { giftBoxLanding } from '../gift-box-ui.js';
const giftPages = new Map([
  ['/regalos', {pet:'all', ...Object.fromEntries(Object.entries(giftCopy).map(([lang,c])=>[lang,[c.seo,c.description]]))}],
  ['/regalos/gatos', {pet:'cat',
    en: ["Gift boxes for cats","Choose two pouches and Churu or a selection of 12 Churu sticks. Pick flavours and a toy."],
    es:['Casitas regalo para gatos','Elige entre una casita con dos sobres y Churu o un surtido de 12 sticks. Personaliza los sabores y el juguete.'],
    ru:['Подарочные домики для кошек','Выберите домик с двумя паучами и Churu или ассорти из 12 стиков. Подберите вкусы и игрушку.'],
    uk:['Подарункові будиночки для котів','Виберіть будиночок із двома паучами та Churu або асорті з 12 стіків. Доберіть смаки й іграшку.']}],
  ['/regalos/perros', {pet:'dog',
    en: ["Gift boxes for dogs","Compare Classic and Play. Choose the treats, wet food and toy for your dog."],
    es:['Casitas regalo para perros','Compara Classic y Play. Elige los premios, la comida húmeda y el juguete para tu perro.'],
    ru:['Подарочные домики для собак','Сравните наборы Classic и Play. Выберите лакомство, влажный корм и игрушку для собаки.'],
    uk:['Подарункові будиночки для собак','Порівняйте набори Classic і Play. Виберіть ласощі, вологий корм та іграшку для собаки.']}]
]);
async function pageData(pathname, rows, selectedVariantId, language) {
  if (giftPages.has(pathname)) {
    const page = giftPages.get(pathname);
    const [title, description] = page[language];
    const formatter = new Intl.NumberFormat(intlLocale(language), {style:'currency',currency:'EUR'});
    const items = giftBoxProducts.map(product => {
      const row = rows.find(item => item.product_id === product.id);
      return row?.sale_price_cents ? {...product, price:row.sale_price_cents / 100} : product;
    });
    const preview = page.pet==='all' ? {src:giftArtwork} : items.find(item => item.pet === page.pet)?.landingImage;
    const list=items.filter(item=>page.pet==='all'||item.pet===page.pet).map(item=>({product_id:item.id}));
    return {title:title+' | CatManDog', description, list, image:absoluteImage(preview?.src), imageAlt:title,
      content:giftBoxLanding(items, {
      language, pet:page.pet, escape:escapeHtml, money:formatter.format,
      productHref:id => storefrontHref(seoProductForId(id).path,language)
    })};
  }
  if (pathname === '/ofertas') {
    const money = new Intl.NumberFormat(intlLocale(language), {
      style: 'currency', currency: 'EUR', currencyDisplay: 'narrowSymbol'
    });
    const offers = rows.filter(row => row.offerPercent && seoProductForId(row.product_id));
    if (offers.length > 1) {
      // Priority can come from a different size of the same product.
      const shelf = listingProducts(storefrontCatalogRows(rows));
      const order = new Map(shelf.map((item, index) => [item.id, index]));
      offers.sort((a, b) => (order.get(a.product_id) ?? Infinity) - (order.get(b.product_id) ?? Infinity));
    }
    const cards = offers
      .map(row => storefrontServerCard(row, language, money, false)).join('');
    const [title, description] = offerSeo[language];
    return { title: `${title} | CatManDog`, description, list: offers, robots: cards ? null : 'noindex,follow',
      content: offersPage(cards, language, storefrontHref('/catalogo', language)) };
  }
  if (pathname === '/') {
    const { title, description, imageAlt } = homeSeoCopy[language];
    return { title, description, imageAlt, image: `${origin}/storefront-media/hero-studio-white-desktop.webp`,
      imageWidth: 1536, imageHeight: 1024 };
  }
  const catFood = catFoodPage(pathname, language);
  const commercialFood = commercialFoodPage(pathname, language);
  const accessory = accessoryPage(pathname, language);
  if (catFood || commercialFood || accessory) {
    const money = new Intl.NumberFormat(intlLocale(language), { style: 'currency', currency: 'EUR', currencyDisplay: 'narrowSymbol' });
    const listingRows = rows.filter(row => seoProductForId(row.product_id))
      .map(row => ({ ...row, deliveryAvailable: row.delivery_available }));
    const variantCounts = new Map();
    for (const { product_id: id } of listingRows) variantCounts.set(id, (variantCounts.get(id) || 0) + 1);
    const renderCard = row => storefrontServerCard(row, language, money, variantCounts.get(row.product_id) === 1);
    if (accessory) {
      const currentRows = listingRows.map(row => ({ ...row, pickupAvailable: row.pickup_available,
        saleStatus: row.sale_status, priceCents: row.price_accepted ? row.sale_price_cents : null }));
      return { title: accessory.title, description: accessory.description,
        content: renderAccessoryPage(accessory, language, currentRows, renderCard) };
    }
    const page = catFood || commercialFood;
    const content = commercialFood
      ? renderCommercialFoodPage(page, language, commercialFoodAssortment(listingRows, page.dog), renderCard)
      : renderCatFoodPage(page, language,
        catFoodAssortment(listingRows, page.local), renderCard);
    return { title: page.title, description: page.description, content };
  }
  const ui = copyByLanguage[language];
  const publishedProduct = seoProductForPath(pathname);
  if (publishedProduct) {
    const product = publicProduct(publishedProduct, rows);
    if (!product) return null;
    const labelFor = language === 'es' ? spanishVariantLabel : label => localizedText(label, language);
    const productPath = storefrontHref(pathname, language);
    // The database is the current SKU list. The boot product can still contain
    // only the original pack of a family expanded by a later supplier import.
    const formatVariants = rows.length
      ? rows.map(row => ({ id: row.variant_id, label: row.label, offerPercent: row.offerPercent, saleStatus:row.sale_status, packageWeightKg: row.package_weight_kg }))
      : product.variants || [];
    const formats = formatVariants.length
      ? orderedVariants({ variants: formatVariants }).map(variant => {
        const label = escapeHtml(labelFor(variant.label)) + (variant.offerPercent ? ` (-${variant.offerPercent}%)` : '');
        if (formatVariants.length === 1) return label;
        if (variant.saleStatus === 'unavailable')
          return `<span aria-disabled="true">${label} · ${({en: "Unavailable", es:'No disponible',ru:'Недоступно',uk:'Недоступно'})[language]}</span>`;
        return `<a href="${escapeHtml(productPath)}?variant=${encodeURIComponent(variant.id)}">${label}</a>`;
      })
      : (product.sizes || []).map(label => escapeHtml(labelFor(label)));
    const hasExplicitSpanishCopy = Boolean(product.localized?.es);
    const copy = language === 'es' && !hasExplicitSpanishCopy
      ? { name: publishedProduct.name || productName(product), description: productDescription(product, publishedProduct) }
      : localizedProductCopy(product, language);
    const description = copy.description || copy.name;
    const atelierCopy = atelierDescription(product, language);
    const stockRows = rows;
    const selected = stockRows.find(row => row.variant_id ===
      (selectedVariantId || defaultVariantId(product, stockRows)));
    const image = productImage(product, selected);
    const facts = language === 'es' && !hasExplicitSpanishCopy
      ? customerFacts(product.details).map(detail => marketEs[detail] || catsAtelierEs[detail] || editorialEs[detail] || esDetails[detail] || yaguToyExpansionEs[detail] || yaguChewTestEs[detail] || yaguBasketEs[detail] || yaguExpansionEs[detail] ||
        (!/[А-Яа-яЁё]/u.test(detail) ? detail : null)).filter(Boolean)
      : customerFacts(copy.details);
    const confirmation = heyboConfirmationFamilies.has(publishedProduct.id)
      ? { en: "On request. We will confirm availability and time before payment.",
      es: 'Por encargo. Confirmaremos la disponibilidad y el plazo antes del pago.',
          ru: 'Под заказ. Подтвердим наличие и сроки перед оплатой.',
          uk: 'Під замовлення. Підтвердимо наявність і терміни перед оплатою.' }[language]
      : publishedProduct.searchListingWithoutPurchase && rows.length &&
        !(selectedVariantId ? searchSaleVariant(selected) : rows.some(searchSaleVariant))
        ? { en: "Check availability before purchasing.",
        es: 'Consulta la disponibilidad antes de comprar.',
            ru: 'Наличие можно уточнить по запросу.',
            uk: 'Наявність можна уточнити за запитом.' }[language] : '';
    const sizeNote = product.approximateSize ? marketApproximateSizeNote[language] : null;
    const originalName = language === 'en' ? catalogHeading(product.id, language, copy.name) : publishedProduct.localizedTitles?.[language] || copy.name;
    const name = catalogHeading(product.id, language, originalName);
    const trail = productTrail(publishedProduct, product, language, name);
    const navigation = productBreadcrumbs(trail, escapeHtml);
    const backPath = product.giftBoxType ? trail[1].href : storefrontHref('/catalogo', language);
    const backText = product.giftBoxType ? {en: "Back to gift sets", es:'Volver a los sets',ru:'Назад к наборам',uk:'Назад до наборів'} :
      {en: "Back to shop", es:'Volver al catálogo',ru:'Назад в каталог',uk:'Назад до каталогу'};
    const seoTitle = language === 'es' ? publishedProduct.title : publishedProduct.localizedTitles?.[language];
    return {
      title: `${seoTitle || originalName} | CatManDog`, name, description,
      ...(product.giftBoxType && image ? {image:absoluteImage(image), imageAlt:name} : {}),
      robots: publishedProduct.indexable ? null : 'noindex,follow',
      content: productLayout(
        `<nav class="product-navigation">${navigation}<a class="product-back-link" href="${backPath}">${backText[language]}</a></nav>`,
        `<div class="product-image real-product-image detail-image${product.giftBoxType && product.pet === 'dog' ? ' dog-set-image' : ''}">${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" width="640" height="640">` : ''}</div>`,
        `<span class="eyebrow">${escapeHtml(product.brand || localizedText(product.category || '', language))}</span><h1>${escapeHtml(name)}</h1><p class="editorial-deck">${escapeHtml(description)}</p>${confirmation ? `<p>${escapeHtml(confirmation)}</p>` : ''}${atelierCopy ? `<section aria-label="${language === 'es' ? 'Detalles del producto' : ui.details}">${atelierCopy.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>` : ''}${facts.length ? `<h2>${ui.details}</h2><ul>${facts.map(fact => `<li>${escapeHtml(fact)}</li>`).join('')}</ul>` : ''}${formats.length ? `<h2>${ui.formats}</h2><p>${formats.join(', ')}</p>${sizeNote ? `<p>${escapeHtml(sizeNote)}</p>` : ''}` : ''}`)
    };
  }
  const pick = seoPickForPath(pathname);
  const category = seoCategoryForPath(pathname);
  if (language !== 'es') {
    const landing = localizedLanding(pathname, language, category, pick, ui);
    if (landing) return landing;
  }
  if (pick) {
    const verified = homeShortcutProducts(catalogProducts, pick.pet)
      .filter(product => seoProducts.some(entry => entry.id === product.id && entry.indexable));
    const links = verified.map(product => {
      const published = seoProducts.find(entry => entry.id === product.id);
      const description = productDescription(product, published);
      const name = published.name || productName(product);
      return `<a class="article-card" href="${published.path}"><h2>${escapeHtml(name)}</h2><p>${escapeHtml(description)}</p></a>`;
    }).join('');
    const other = pick.pet === 'cat' ? '/selecciones/perros' : '/selecciones/gatos';
    const otherLabel = pick.pet === 'cat' ? 'Ver la selección para perros' : 'Ver la selección para gatos';
    return {
      title: `${pick.title} | CatManDog`, description: pick.description,
      content: `<div class="page"><article class="editorial-article"><header class="editorial-header"><p class="editorial-kicker">Selección CatManDog</p><h1>${escapeHtml(pick.title)}</h1><p class="editorial-deck">${escapeHtml(pick.intro)}</p></header><div class="editorial-body"><h2>${pick.pet === 'cat' ? 'Alimentación, agua y juego' : 'Alimentación y juego'}</h2><p>${escapeHtml(pick.description)}</p><div class="journal-grid">${links}</div><p><a class="text-link" href="${other}">${otherLabel}</a></p><p><a class="text-link" href="/catalogo">Ver todo el catálogo</a></p></div></article></div>`
    };
  }
  if (category) return {
    title: `${category.title} | CatManDog`, description: category.description,
    robots: category.indexable ? null : 'noindex,follow',
    content: `<div class="page"><h1 class="page-title">${escapeHtml(category.title)}</h1><p class="lead">${escapeHtml(category.intro)}</p>${category.group === 'litter' ? litterDeliveryNotice(language) : ''}<p><a class="text-link" href="/catalogo">Todo el catálogo</a></p>${productLinks(pathname)}</div>`
  };
  if (pathname === '/recogida') return {
    title: 'Disponible para recogida | CatManDog',
    description: 'Consulta los productos de CatManDog con disponibilidad física para recogida en València',
    robots: 'noindex,follow',
    content: '<div class="page"><h1 class="page-title">Disponible para recogida</h1><p class="lead">Consulta los productos con disponibilidad física para recogida en València</p><p>Cargando disponibilidad actual</p></div>'
  };
  return null;
}

function journalPage(requestPath) {
  const journal = journalRoute(requestPath);
  if (!journal) return null;

  const { language, id } = journal;
  const copy = journalCopy(language);
  const alternates = Object.fromEntries(journalLanguages.map(lang => [lang, origin + journalPath(lang, id)]));
  alternates['x-default'] = alternates.es;
  if (!id) return {
    language, alternates,
    title: `${copy.title} | CatManDog`,
    description: copy.description,
    content: renderJournalList(language)
  };

  const article = journalArticles(language).find(item => item.id === id);
  const url = origin + requestPath;
  const image = absoluteImage(article.cover.src);
  const articleImages = [image, ...article.sections.flatMap(section =>
    section.photo?.src ? [absoluteImage(section.photo.src)] : [])].filter(Boolean);
  return {
    language, alternates, image, imageAlt: article.cover.alt,
    imageWidth: article.cover.width, imageHeight: article.cover.height, type: 'article',
    title: `${article.seo?.title || article.title} | CatManDog`,
    description: article.seo?.description || article.summary,
    content: renderJournalArticle(article, language),
    articleSchema: {
      '@context': 'https://schema.org', '@type': 'BlogPosting',
      mainEntityOfPage: url, url, inLanguage: language,
      headline: article.title, description: article.summary, image: articleImages,
      author: { '@type': 'Organization', name: 'CatManDog', url: origin },
      publisher: { '@type': 'Organization', name: 'CatManDog', url: origin },
      ...(article.datePublished ? { datePublished: article.datePublished, ...(article.dateModified ? { dateModified: article.dateModified } : {}) } :
        article.id === 'cat-neutering' ? { datePublished: '2026-11-28', dateModified: article.dateModified } :
        article.dateModified ? { dateModified: article.dateModified } :
          article.relatedIds ? { datePublished: '2026-11-28' } : {})
    }
  };
}

export async function seoDocument(requestPath, db = null, selectedVariantId = null, query = '') {
  const { pathname, language } = storefrontRoute(requestPath);
  const published = seoProductForPath(pathname);
  const catFood = catFoodPage(pathname, language);
  const directory = seoCategoryForPath(pathname) || seoPickForPath(pathname);
  const snapshot = db && (directory || giftPages.has(pathname) || pathname === '/catalogo' || pathname === '/ofertas' || published || catFood || commercialFoodPage(pathname, language) || accessoryPage(pathname, language))
    ? (await catalogSnapshot(db)).filter(row => !row.storefront_hidden).map(offerRow) : [];
  const rows = published ? snapshot.filter(row => row.product_id === published.id) : snapshot;
  if (db && published?.id.startsWith('heybopet-') &&
      !rows.some(row => !selectedVariantId || row.variant_id === selectedVariantId)) return null;
  const journal = journalPage(requestPath);
  const catalogPage = pathname === '/catalogo' && {
    title: language === 'es' ? 'Catálogo de productos para gatos y perros | CatManDog' :
      `${storefrontPageCopy(pathname, language)[0]} | CatManDog`,
    description: storefrontPageCopy(pathname, language)[1],
    content: renderCatalogFirstPage(db ? storefrontCatalogRows(snapshot) : null,
      language, query)
  };
  let data = journal || catalogPage;
  if (!data && db && directory) {
    const category = seoCategoryForPath(pathname);
    const pick = seoPickForPath(pathname);
    const [title, description] = language === 'es'
      ? [directory.title, directory.description] : storefrontPageCopy(pathname, language);
    data = {
      title: `${title} | CatManDog`, description,
      robots: category && !category.indexable ? 'noindex,follow' : undefined,
      content: renderCatalogFirstPage(storefrontCatalogRows(snapshot), language, query, {category, pick})
    };
  }
  if (!data) data = await pageData(pathname, rows, selectedVariantId, language);
  if (!data) return null;
  if (db && published) {
    const eligible = selectedVariantId ? rows.some(row => row.variant_id === selectedVariantId && searchListingVariant(published, row))
      : rows.some(row => searchListingVariant(published, row));
    if (!eligible) data.robots = 'noindex,follow';
  }
  const canonical = journal ? requestPath : storefrontHref(pathname, language);
  const alternate = data.alternates
    ? Object.entries(data.alternates).map(([lang, url]) =>
      `<link rel="alternate" hreflang="${lang}" href="${escapeHtml(url)}">`).join('')
    : !data.robots ? languageAlternates(pathname, origin) : '';
  const isHome = pathname === '/';
  const template = localizedShell(await readFile(shell, 'utf8'), language, isHome)
    .replace(/<!--preload-en:(\/storefront-build\/english-[A-Z0-9]{8}\.js)-->/u,
      language === 'en' ? '<link rel="modulepreload" href="$1">' : '');
  let offerMarkup = '';
  if (db && published?.indexable && !data.robots) {
    const product = publicProduct(published, rows);
    const defaultId = defaultVariantId(product, rows);
    const selected = rows.find(row => row.variant_id === (selectedVariantId || defaultId));
    const reviews = selected ? await productReviews(db, selected.variant_id) : null;
    if (reviews?.count) data.content += renderProductReviews(reviews, language);
    const image = absoluteImage(productImage(product, selected));
    const preorder = selected?.sale_status === 'preorder' && selected.orderable && selected.price_accepted && selected.sale_price_cents > 0 &&
      !heyboConfirmationFamilies.has(published.id);
    const hasStorefrontOffer = (selected?.delivery_available === true || preorder) && Boolean(image);
    if (hasStorefrontOffer || reviews?.count) {
      const gtin = retailGtin(product, selected.variant_id);
      const jsonLd = {
        '@context': 'https://schema.org', '@type': 'Product',
        url: `${origin}${canonical}`, mainEntityOfPage: `${origin}${canonical}`,
        name: data.name, description: data.description,
        ...(image ? { image: [image, ...additionalImages(selected.variant_id, image)] } : {}),
        sku: selected.variant_id,
        ...(gtin ? { [`gtin${gtin.length}`]: gtin } : {}),
        ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
        ...(reviews?.count ? {
          aggregateRating: { '@type': 'AggregateRating', ratingValue: reviews.average, ratingCount: reviews.count },
          review: reviews.reviews.map(item => ({
            '@type': 'Review', author: { '@type': 'Person', name: item.name },
            reviewRating: { '@type': 'Rating', ratingValue: item.rating },
            ...(item.comment ? { reviewBody: item.comment } : {})
          }))
        } : {}),
        ...(hasStorefrontOffer ? { offers: { '@type': 'Offer', url: variantUrl(canonical, selected.variant_id),
          priceCurrency: 'EUR', price: price(selected.sale_price_cents),
          availability: preorder ? 'https://schema.org/PreOrder' : selected.pickup_available || merchantVariant(selected)
            ? 'https://schema.org/InStock' : 'https://schema.org/OnlineOnly',
          itemCondition: 'https://schema.org/NewCondition' } } : {})
      };
      offerMarkup = `<script type="application/ld+json">${safeJson(jsonLd)}</script>`;
    }
    if (hasStorefrontOffer) {
      const display = shopAvailability(product, selected, language);
      const label = language === 'es' ? spanishVariantLabel(selected.label) : localizedText(selected.label, language);
      const money = new Intl.NumberFormat(intlLocale(language), {
        style: 'currency', currency: 'EUR', currencyDisplay: 'narrowSymbol'
      });
      const family = rows.length > 1;
      const option = localizedText(product.optionLabel || 'Вариант', language);
      const caption = localizedText(family ? 'Цена выбранного варианта' : 'Цена товара', language);
      const discount = selected.offerPercent
        ? ` <del class="offer-regular">${money.format(selected.regularPriceCents / 100)}</del> <span class="offer-badge">-${selected.offerPercent}%</span>` : '';
      // Match the interactive price block so the price stays in place on mobile.
      const offer = `${family ? `<p class="variant-current">${escapeHtml(option)}: ${escapeHtml(label)}</p>` : ''}
        <span class="detail-price-label">${escapeHtml(caption)}</span>
        <div class="detail-price">${money.format(selected.sale_price_cents / 100)}${discount}</div>
        <p class="product-seo-offer">${escapeHtml([!family && label, display.status === 'available' ? deliveryText(language,display.pickup ? 'stock' : 'normal') : display.label].filter(Boolean).join(' · '))}</p>`;
      data.content = data.content.replace('</h1>', () => '</h1>' + offer);
    }
  }
  const siteNameMarkup = isHome ? '<meta property="og:site_name" content="CatManDog">' : '';
  const listMarkup = data.list?.length ? `<script type="application/ld+json">${safeJson({
    '@context': 'https://schema.org', '@type': 'ItemList', name: data.title,
    itemListElement: data.list.map((row, i) => ({
      '@type': 'ListItem', position: i + 1,
      url: row.variant_id ? variantUrl(storefrontHref(seoProductForId(row.product_id).path, language), row.variant_id) : origin+storefrontHref(seoProductForId(row.product_id).path, language)
    }))
  })}</script>` : '';
  const websiteMarkup = isHome && language === 'es'
    ? `<script type="application/ld+json">${safeJson({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': `${origin}/#website`, url: `${origin}/`, name: 'CatManDog',
          publisher: { '@id': `${origin}/#organization` } },
        { '@type': 'OnlineStore', '@id': `${origin}/#organization`, url: `${origin}/`, name: 'CatManDog',
          logo: `${origin}/storefront-media/catmandog-logo-512.png` }
      ]
    })}</script>` : '';
  const articleMarkup = data.articleSchema
    ? `<script type="application/ld+json">${safeJson(data.articleSchema)}</script>` : '';
  const imageMarkup = data.image ? `<meta property="og:image" content="${escapeHtml(data.image)}">` : '';
  const imageAltMarkup = data.imageAlt ? `<meta property="og:image:alt" content="${escapeHtml(data.imageAlt)}">` : '';
  const imageSizeMarkup = data.imageWidth && data.imageHeight
    ? `<meta property="og:image:width" content="${data.imageWidth}"><meta property="og:image:height" content="${data.imageHeight}">` : '';
  const defaultSku = published && defaultVariantId(publicProduct(published, rows), rows);
  const preferred = published && (rows.find(row => row.variant_id === selectedVariantId) ||
    rows.find(row => row.variant_id === defaultSku));
  const guard = snapshot.length
    ? `<meta name="catalog-snapshot" content="${published ? 1 : snapshot.length}"${preferred ? ` data-sku="${escapeHtml(preferred.variant_id)}"` : ''}>`
    : '';
  const html = template
    .replace('<!-- footer-shopping-links -->', footerShoppingLinks(language) + accessoryFooterLinks(language) +
      [...giftPages].map(([path,page]) => '<a data-no-translate href="'+storefrontHref(path,language)+'">'+page[language][0]+'</a>').join(''))
    .replace(/<title>[^<]*<\/title>/u, `<title>${escapeHtml(data.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/u,
      `<meta name="description" content="${escapeHtml(data.description)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/u,
      `<link rel="canonical" href="${origin}${canonical}">`)
    .replace('</head>', `${guard}${data.robots ? `<meta name="robots" content="${data.robots}">` : ''}<meta property="og:type" content="${data.type || 'website'}"><meta property="og:title" content="${escapeHtml(data.title)}"><meta property="og:description" content="${escapeHtml(data.description)}"><meta property="og:url" content="${origin}${canonical}">${siteNameMarkup}${imageMarkup}${imageAltMarkup}${imageSizeMarkup}${alternate}${websiteMarkup}${articleMarkup}${listMarkup}${offerMarkup}</head>`);
  return data.content ? html.replace(/<main id="app">[\s\S]*?<\/main>/u,
    `<main id="app" data-server-content>${data.content}</main>`) : html;
}

export async function serveSeo(req, res, pathname, db = null) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  if (pathname === '/sitemap.xml') {
    let sitemap = await readFile(sitemapFile, 'utf8');
    if (db) {
      const snapshot = await catalogSnapshot(db);
      if (snapshot.some(row => !row.storefront_hidden && offerRow(row).offerPercent && seoProductForId(row.product_id))) {
        sitemap = sitemap.replace('</urlset>', `  <url><loc>${origin}/ofertas</loc></url>\n</urlset>`);
      }
      const searchListings = new Set(snapshot.filter(row =>
        searchListingVariant(seoProductForId(row.product_id), row)).map(row => row.product_id));
      sitemap = sitemap.replace(/<url>\s*<loc>https:\/\/catmandog\.es([^<]*)<\/loc>[\s\S]*?<\/url>\s*/gu, (entry, path) => {
        const product = seoProductForPath(path);
        return product && !searchListings.has(product.id) ? '' : entry;
      });
    }
    const variants = [...sitemap.matchAll(/<loc>https:\/\/catmandog\.es(\/[^<]*)<\/loc>/gu)]
      .filter(([, path]) => !journalRoute(path))
      .flatMap(([, path]) => ['ru', 'uk', 'en'].map(language => {
        const localPath = path.endsWith('-es.html') ? path.replace('-es.html', language === 'ru' ? '.html' : '-'+language+'.html')
          : storefrontHref(path, language);
        return `  <url><loc>${origin}${localPath}</loc></url>\n`;
      }));
    const body = sitemap.replace('</urlset>', variants.join('') + '</urlset>');
    res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8',
      'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : body);
    return true;
  }
  const { pathname: basePath, language } = storefrontRoute(pathname);
  function unavailablePage(status) {
    const message = { en: "This product is no longer available",
    es: 'Este producto ya no está disponible', ru: 'Товар снят с продажи',
      uk: 'Товар знято з продажу' }[language];
    const catalogLabel = { en: "Browse products", es: 'Ver catálogo', ru: 'В каталог', uk: 'До каталогу' }[language];
    const body = `<!doctype html><html lang="${language}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${message} · CatManDog</title><main><h1>${message}</h1><a href="${storefrontHref('/catalogo', language)}">${catalogLabel}</a></main></html>`;
    res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex',
      'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : body);
    return true;
  }
  if (isRetiredProductPath(basePath)) return unavailablePage(410);
  const query = new URL(req.url || pathname, origin).search;
  const legacyJournal = legacyJournalRoute(pathname);
  if (legacyJournal || pathname === '/index.html' || pathname === '/ru' || pathname === '/uk' || pathname === '/en') {
    const destination = legacyJournal ? journalPath(legacyJournal.language, legacyJournal.id) : storefrontHref('/', language);
    res.writeHead(301, { Location: destination + query,
      'Cache-Control': 'public, max-age=3600' });
    res.end();
    return true;
  }
  const correctedLeonardoPaths = {
    '/producto/leonardo-pulled-beef-beef': '/producto/leonardo-beef-extra-pulled-beef',
    '/producto/leonardo-pulled-beef-chicken': '/producto/leonardo-chicken-extra-pulled-beef',
    '/producto/leonardo-pulled-beef-duck': '/producto/leonardo-duck-extra-pulled-beef',
    '/producto/leonardo-pulled-beef-lamb': '/producto/leonardo-lamb-extra-pulled-beef',
    '/producto/leonardo-pulled-beef-turkey': '/producto/leonardo-turkey-extra-pulled-beef',
    '/producto/leonardo-finest-selection-senior-pure-chicken': '/producto/leonardo-finest-selection-senior-chicken-pure',
    '/producto/leonardo-quality-selection-poultry': '/producto/leonardo-quality-selection-poultry-pure',
    '/producto/leonardo-finest-selection-senior-pure-beef': '/producto/leonardo-finest-selection-senior-veal-pure',
    '/producto/leonardo-finest-selection-beef-vegetables': '/producto/leonardo-finest-selection-veal-vegetables',
    '/producto/leonardo-finest-selection-venison-blueberries': '/producto/leonardo-finest-selection-venison-bilberries'
  };
  if (Object.hasOwn(correctedLeonardoPaths, basePath)) {
    res.writeHead(301, { Location: storefrontHref(correctedLeonardoPaths[basePath], language) + query,
      'Cache-Control': 'public, max-age=3600' });
    res.end();
    return true;
  }
  const params = new URL(req.url || pathname, origin).searchParams;
  const body = await seoDocument(pathname, db, params.get('variant'), params);
  if (!body && db && seoProductForPath(basePath)?.id.startsWith('heybopet-')) {
    return unavailablePage(404);
  }
  if (!body) return false;
  const noindex = body.includes('<meta name="robots" content="noindex,follow">');
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    ...(noindex ? { 'X-Robots-Tag': 'noindex' } : {}) });
  res.end(req.method === 'HEAD' ? undefined : body);
  return true;
}

const unitPricingCategories = new Set(['Корм', 'Лакомства', 'Наполнитель', 'Уход']);

function merchantUnitPricing(row, product, size) {
  if (!unitPricingCategories.has(row.category || product.category)) return '';
  const kilograms = Number(row.package_weight_kg);
  const measures = [...size.matchAll(/(?:^| · )(?:(\d+)\s*×\s*)?(\d+(?:[,.]\d+)?)\s*(kg|g|ml|l)(?=$| · )/giu)];
  let amount, unit;
  if (Number.isFinite(kilograms) && kilograms > 0 && !measures[0]?.[1]) {
    unit = kilograms < 1 ? 'g' : 'kg';
    amount = unit === 'g' ? Math.round(kilograms * 1000) : kilograms;
  } else if (measures.length === 1) {
    const [, count, decimal, suffix] = measures[0];
    amount = Number(count || 1) * Number(decimal.replace(',', '.'));
    unit = suffix.toLowerCase();
  }
  if (!Number.isFinite(amount) || amount <= 0) return '';
  const base = unit === 'ml' || unit === 'l' ? '1l' : '1kg';
  return `<g:unit_pricing_measure>${amount}${unit}</g:unit_pricing_measure><g:unit_pricing_base_measure>${base}</g:unit_pricing_base_measure>`;
}

const merchantFeedLanguages = new Map([
  ['/google-products.xml', 'es'],
  ['/google-products-ru.xml', 'ru'],
  ['/google-products-uk.xml', 'uk'],
  ['/google-products-en.xml', 'en']
]);

const merchantFeedCopy = {
  en: ["products available online", "Products available for purchase at CatManDog"],
  es: ['productos disponibles online', 'Productos disponibles para compra en CatManDog'],
  ru: ['товары для заказа онлайн', 'Товары, доступные для покупки в CatManDog'],
  uk: ['товари для замовлення онлайн', 'Товари, доступні для покупки в CatManDog']
};

const merchantLanguage = {
  en: { pets: {cat: 'Cats', dog: 'Dogs'}, audience: {cat: 'for cats', dog: 'for dogs'},
    food: {dry: 'Dry food', wet: 'Wet food'}, genericFood: 'Food',
    foodWords: /food|stew|mousse|pâté/iu, packaging: 'Pack size: ',
    audienceWords: {cat: /cat|kitten/iu, dog: /dog|pupp/iu},
    treats: {cat: 'Creamy cat treat', dog: 'Dog treat'}, productTypes: {
      food: 'Food', dry: 'Dry food', wet: 'Wet food', snacks: 'Treats and snacks',
      cream: 'Creamy treats', jerkies: 'Dried meat', chews: 'Natural chews',
      litter: 'Litter and hygiene', gift: 'Gift boxes',
      care: 'Grooming and care', nails: 'Nail care', coat: 'Coat care',
      accessories: 'Toys and accessories', toys: 'Toys', beds: 'Beds',
      scratching: 'Scratchers', mats: 'Lick mats', carriers: 'Carriers and travel bags',
      bowls: 'Bowls and feeders', fountain: 'Water fountains', filter: 'Replacement filters'
    } },
  es: { pets: {cat: 'Gatos', dog: 'Perros'}, audience: {cat: 'para gatos', dog: 'para perros'},
    food: {dry: 'Pienso seco', wet: 'Comida húmeda'}, genericFood: 'Alimento',
    foodWords: /pienso|comida húmeda|alimento (?:seco|húmedo)/iu, packaging: 'Formato: ',
    audienceWords: {cat: /gat[oa]s?|gatitos?/iu, dog: /perr[oa]s?|cachorros?/iu},
    treats: {cat: 'Premio cremoso', dog: 'Premio'}, productTypes: {
      food: 'Alimentación', dry: 'Pienso seco', wet: 'Comida húmeda', snacks: 'Premios y snacks',
      cream: 'Snacks cremosos', jerkies: 'Tiras de carne deshidratada', chews: 'Masticables de carne deshidratada',
      litter: 'Arena e higiene > Arena para gatos', gift: 'Regalos > Lotes de regalo',
      care: 'Higiene y cuidado', nails: 'Cuidado de uñas', coat: 'Cuidado del pelo',
      accessories: 'Juguetes y accesorios', toys: 'Juguetes', beds: 'Camas y cunas',
      scratching: 'Rascadores', mats: 'Alfombrillas para lamer', carriers: 'Viaje > Transportines y bolsos',
      bowls: 'Comederos y bebederos', fountain: 'Fuentes de agua', filter: 'Filtros de recambio'
    } },
  ru: { pets: {cat: 'Кошки', dog: 'Собаки'}, audience: {cat: 'для кошек', dog: 'для собак'},
    food: {dry: 'Сухой корм', wet: 'Влажный корм'}, genericFood: 'Корм',
    foodWords: /корм/iu, packaging: 'Фасовка: ',
    audienceWords: {cat: /кош[ке]|кот[оёяе]/iu, dog: /собак|щенк|щеня/iu},
    treats: {cat: 'Кремовое лакомство', dog: 'Лакомство'}, productTypes: {
      food: 'Корм', dry: 'Сухой корм', wet: 'Влажный корм', snacks: 'Лакомства',
      cream: 'Кремовые лакомства', jerkies: 'Сушёные мясные полоски', chews: 'Жевательные лакомства',
      litter: 'Туалет и гигиена > Наполнитель', gift: 'Подарки > Подарочные наборы',
      care: 'Уход', nails: 'Уход за когтями', coat: 'Уход за шерстью',
      accessories: 'Игрушки и аксессуары', toys: 'Игрушки', beds: 'Лежанки',
      scratching: 'Когтеточки', mats: 'Коврики для вылизывания', carriers: 'Поездки > Переноски',
      bowls: 'Миски и поилки', fountain: 'Фонтаны-поилки', filter: 'Сменные фильтры'
    } },
  uk: { pets: {cat: 'Коти', dog: 'Собаки'}, audience: {cat: 'для котів', dog: 'для собак'},
    food: {dry: 'Сухий корм', wet: 'Вологий корм'}, genericFood: 'Корм',
    foodWords: /корм/iu, packaging: 'Фасування: ',
    audienceWords: {cat: /кошен|кот[іие]/iu, dog: /собак|цуцен/iu},
    treats: {cat: 'Кремові ласощі', dog: 'Ласощі'}, productTypes: {
      food: 'Корм', dry: 'Сухий корм', wet: 'Вологий корм', snacks: 'Ласощі',
      cream: 'Кремові ласощі', jerkies: 'Сушені м’ясні смужки', chews: 'Жувальні ласощі',
      litter: 'Туалет і гігієна > Наповнювач', gift: 'Подарунки > Подарункові набори',
      care: 'Догляд', nails: 'Догляд за кігтями', coat: 'Догляд за шерстю',
      accessories: 'Іграшки й аксесуари', toys: 'Іграшки', beds: 'Лежаки',
      scratching: 'Дряпки', mats: 'Килимки для вилизування', carriers: 'Подорожі > Переноски',
      bowls: 'Миски й поїлки', fountain: 'Фонтанчики-поїлки', filter: 'Змінні фільтри'
    } }
};

const merchantKind = (row, product) => row.category || product.category;
const merchantPet = (row, product) => row.pet || product.pet;
const merchantFood = (row, product) => row.food_type || product.foodType;
function merchantFoodLabel(row, product, language) {
  const local = merchantLanguage[language];
  return [local.food[merchantFood(row, product)] || local.genericFood,
    local.audience[merchantPet(row, product)]].filter(Boolean).join(' ');
}

function merchantBaseName(name, row, product, language) {
  const category = merchantKind(row, product), pet = merchantPet(row, product), local = merchantLanguage[language];
  // Some ES catalog names already contain the audience; place it only once in the feed.
  if (language === 'es' && category === 'Корм' && !local.foodWords.test(name)) {
    name = name.replace(/\s+para (?:perros|gatos)$/iu, '');
  }
  if (category === 'Корм' && !local.foodWords.test(name)) {
    const prefix = merchantFoodLabel(row, product, language);
    if (language === 'es' && pet === 'cat' && /\bkitten\b/iu.test(name)) return prefix.replace('para gatos', 'para gatitos') + ' ' + name;
    if (language === 'es' && pet === 'dog' && /\bpuppy\b/iu.test(name)) return prefix.replace('para perros', 'para cachorros') + ' ' + name;
    return prefix + ' ' + name;
  }
  if (category === 'Корм' && local.audience[pet] && !local.audienceWords[pet]?.test(name)) {
    return name.replace(local.foodWords, value => value + ' ' + local.audience[pet]);
  }
  if (category === 'Лакомства' && language !== 'es' && local.treats[pet] && !/лакомств|ласощ/iu.test(name)) {
    return [local.treats[pet], local.audience[pet], name].filter(Boolean).join(' ');
  }
  return name;
}

function merchantProductType(row, product, language) {
  const pet = merchantPet(row, product), local = merchantLanguage[language], d = local.productTypes;
  const category = merchantKind(row, product);
  if (!local.pets[pet]) return '';
  const variants = {
    'yagu-7516214-studio': ['snacks', 'jerkies'],
    'yagu-7515817-catalog-pack': ['accessories', 'scratching'],
    'yagu-7515987-studio': ['accessories', 'mats'],
    'yagu-1127352': ['accessories', 'beds'],
    'yagu-1128036': ['accessories', 'beds'],
    'yagu-1128082': ['accessories', 'beds'],
    'yagu-7510074-studio': ['care', 'nails'],
    'yagu-7510082-studio': ['care', 'nails'],
    'yagu-M0295-studio': ['care', 'coat'],
    'heybopet-hb-pwfs-s30s-white': ['bowls', 'fountain'],
    'heybopet-pwf-filters-3-box': ['bowls', 'filter']
  };
  const path = variants[row.variant_id] || ({
    'Корм': ['food', merchantFood(row, product)],
    'Лакомства': ['snacks', pet === 'cat' ? 'cream' : 'chews'],
    'Подарочные наборы': ['gift'], 'Наполнитель': ['litter'], 'Уход': ['care'],
    'Миски и поилки': ['bowls'], 'Переноски': ['carriers'], 'Игрушки и аксессуары': ['accessories', 'toys']
  })[category];
  return path ? [local.pets[pet], ...path.map(key => d[key]).filter(Boolean)].join(' > ') : '';
}

function merchantFoodDescription(copy, row, product, language, size) {
  const local = merchantLanguage[language];
  const verifiedFamilyCopy = language === 'uk' && Object.hasOwn(merchantUkrainianFoodDescriptions, row.product_id)
    ? merchantUkrainianFoodDescriptions[row.product_id] : '';
  const base = (verifiedFamilyCopy || copy.description || '').trim();
  const sentence = value => /[.!?]$/u.test(value) ? value : value + '.';
  const details = [];
  if (!base) details.push(sentence(merchantFoodLabel(row, product, language)));
  else {
    if (!local.foodWords.test(base) && !local.audienceWords[merchantPet(row, product)]?.test(base)) {
      details.push(sentence(merchantFoodLabel(row, product, language)));
    }
    details.push(sentence(base));
  }
  // Existing product text is authoritative. Add just the verified pack if
  // it is absent; avoid copy padding or new nutritional/health claims.
  if (/^\d+(?:[,.]\d+)?\s*(kg|g|кг|г)$/iu.test(size) && !base.includes(size)) details.push(sentence(local.packaging + size));
  return details.join(' ');
}

const churuRetailPackFlavours = new Map([
  ['tc-0707caf730-reference-pack', ['с курицей', 'з куркою', 'chicken']],
  ['tc-dc3d6d94c2-reference-pack', ['с курицей и сыром', 'з куркою та сиром', 'chicken and cheese']],
  ['tc-4e50c58957-reference-pack', ['с тунцом', 'з тунцем', 'tuna']],
  ['tc-768abf17c2-reference-pack', ['с тунцом и гребешком', 'з тунцем і гребінцем', 'tuna and scallop']]
]);

function localizedMerchantPackDescription(variantId, language) {
  const flavours = churuRetailPackFlavours.get(variantId);
  if (!flavours) return '';
  if (language === 'en') return `Churu creamy cat treats with ${flavours[2]}. Four 14 g sticks per pack, 56 g in total.`;
  if (language === 'ru') return `Кремовое лакомство Churu для кошек ${flavours[0]}. В упаковке 4 стика по 14 г, всего 56 г.`;
  if (language === 'uk') return `Кремові ласощі Churu для котів ${flavours[1]}. В упаковці 4 стіки по 14 г, усього 56 г.`;
  return '';
}

export async function serveMerchantFeed(req, res, pathname, db) {
  const language = merchantFeedLanguages.get(pathname);
  if (!language || !['GET', 'HEAD'].includes(req.method)) return false;
  if (!db) { res.writeHead(503, { 'Cache-Control': 'no-store' }); res.end(); return true; }
  const snapshot = (await catalogSnapshot(db)).filter(row => !row.storefront_hidden);
  const variantCountByProduct = new Map();
  for (const row of snapshot) variantCountByProduct.set(row.product_id,
    (variantCountByProduct.get(row.product_id) || 0) + 1);
  const rows = snapshot.filter(merchantVariant).map(offerRow);
  const items = rows.map(row => {
    // ES has no postcode targeting for shipping. Quote one unit at the national
    // checkout rate, with the nationwide 2-10 business day window including islands.
    const shipping = merchantShipping(row);
    if (!shipping.available) return '';
    const published = seoProducts.find(item => item.id === row.product_id && item.indexable);
    if (!published) return '';
    const product = products.find(item => item.id === row.product_id) || {
      id: row.product_id, name: row.name, brand: row.brand, description: row.description,
      image: { src: row.image_path } };
    const image = absoluteImage(productImage(product, row));
    if (!image) return '';
    const variant = product.variants?.find(item => item.id === row.variant_id);
    const gtin = retailGtin(product, row.variant_id);
    const label = row.label || variant?.label;
    const spanishSize = spanishVariantLabel(label);
    const size = language === 'es' ? spanishSize : localizedText(label, language) || '';
    const copy = language === 'es' ? {
      name: published.name || productName(product), description: productDescription(product, published)
    } : localizedProductCopy(product, language);
    const name = language === 'en' ? catalogHeading(product.id, language, copy.name) : merchantBaseName(copy.name, row, product, language);
    const variantTitle = size.split(' · ').filter(part => part && !name.endsWith(part)).join(' · ');
    const override = Object.hasOwn(merchantCopyOverrides, row.variant_id) ? merchantCopyOverrides[row.variant_id] : null;
    const titleOverride = language === 'es' ? override?.title : override?.[language + 'Title'];
    const descriptionOverride = language === 'es' ? override?.description : override?.[language + 'Description'];
    const title = titleOverride || (variantTitle ? `${name} - ${variantTitle}` : name);
    const description = descriptionOverride || localizedMerchantPackDescription(row.variant_id, language) ||
      (merchantKind(row, product) === 'Корм' ? merchantFoodDescription(copy, row, product, language, size) : copy.description || name);
    const productType = merchantProductType(row, product, language);
    const link = variantUrl(storefrontHref(published.path, language), row.variant_id);
    const assembled = Boolean(product.giftBoxType);
    const attributes = merchantVariantAttributes(row.variant_id, language, size);
    const variantNames = {
      en: {size: "size", color: 'color', scent: 'scent'},
      es: {size: 'tamaño', color: 'color', scent: 'aroma'},
      ru: {size: 'размер', color: 'цвет', scent: 'аромат'},
      uk: {size: 'розмір', color: 'колір', scent: 'аромат'}
    }[language];
    const options = Object.entries(variantNames).filter(([field]) => attributes[field]);
    const grouped = variantCountByProduct.get(row.product_id) > 1 && options.length > 0;
    const variantOptions = grouped ? options.map(([field, label]) =>
      `<g:variant_option><g:name>${escapeXml(label)}</g:name><g:value>${escapeXml(attributes[field])}</g:value></g:variant_option>`
    ).join('') : '';
    return [
      `<item><g:id>${escapeXml(row.variant_id)}</g:id>`,
      generatedMerchantText('title', title), generatedMerchantText('description', description),
      `<link>${escapeXml(link)}</link><g:image_link>${escapeXml(image)}</g:image_link>`,
      ...additionalImages(row.variant_id, image).map(url =>
        `<g:additional_image_link>${escapeXml(url)}</g:additional_image_link>`),
      `<g:availability>${row.merchant_availability}</g:availability>`,
      `<g:price>${price(row.regularPriceCents ?? row.sale_price_cents)} EUR</g:price>`,
      row.offerPercent && `<g:sale_price>${price(row.sale_price_cents)} EUR</g:sale_price>`,
      row.offerPercent && row.offer_start && row.offer_end &&
        `<g:sale_price_effective_date>${new Date(row.offer_start).toISOString().slice(0,16)}Z/${new Date(row.offer_end).toISOString().slice(0,16)}Z</g:sale_price_effective_date>`,
      `<g:shipping><g:country>ES</g:country><g:price>${price(shipping.deliveryCents)} EUR</g:price>`,
      '<g:min_handling_time>1</g:min_handling_time><g:max_handling_time>2</g:max_handling_time>',
      '<g:min_transit_time>1</g:min_transit_time><g:max_transit_time>8</g:max_transit_time>',
      '<g:handling_cutoff_time>1700</g:handling_cutoff_time><g:handling_cutoff_timezone>Europe/Madrid</g:handling_cutoff_timezone></g:shipping>',
      '<g:condition>new</g:condition>',
      product.brand && `<g:brand>${escapeXml(product.brand)}</g:brand>`,
      productType && `<g:product_type>${escapeXml(productType)}</g:product_type>`,
      grouped && `<g:item_group_id>${escapeXml(product.id)}</g:item_group_id>`,
      grouped && `<g:item_group_title>${escapeXml(name)}</g:item_group_title>`,
      variantOptions,
      (grouped || attributes.explicit) && attributes.size && `<g:size>${escapeXml(attributes.size)}</g:size>`,
      attributes.color && `<g:color>${escapeXml(attributes.color)}</g:color>`,
      assembled ? '<g:identifier_exists>no</g:identifier_exists>' : gtin ? `<g:gtin>${gtin}</g:gtin>` : '',
      !assembled && merchantUnitPricing(row, product, spanishSize), '</item>'
    ].filter(Boolean).join('');
  }).filter(Boolean);
  const [channelTitle, channelDescription] = merchantFeedCopy[language];
  const channelUrl = language === 'es' ? origin : origin + storefrontHref('/', language);
  const channel = `<title>CatManDog - ${channelTitle}</title><link>${channelUrl}</link><description>${channelDescription}</description>`;
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>${channel}${items.join('')}</channel></rss>`;
  res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'public, max-age=900', 'X-Content-Type-Options': 'nosniff' });
  res.end(req.method === 'HEAD' ? undefined : body);
  return true;
}

// Same rules as the storefront and XML generator. No Google account status inferred.
export function skuPublication(row) {
  const page = seoProductForId(row.product_id);
  const product = (page && publicProduct(page, [row])) || {
    id: row.product_id, name: row.name, description: row.description, image: row.image_path
  };
  const image = productImage(product, row);
  const languages = ['es','ru','uk', 'en'].filter(language => {
    const copy = language === 'es' && !product.localized?.es
      ? { name: page?.name || productName(product), description: productDescription(product, page || {}) }
      : localizedProductCopy(product, language);
    return copy.name?.trim() && copy.description?.trim() && copy.description !== copy.name &&
      copy.description !== product.name && !(language === 'es' && /[а-яёіїє]/iu.test(copy.description)) &&
      !(language === 'uk' && copy.description === localizedProductCopy(product, 'ru').description);
  });
  return {
    path: page?.path || null, languages, image: Boolean(image),
    gtin: retailGtin(product, row.variant_id) || null,
    index: Boolean(page?.indexable && searchListingVariant(page, row)),
    feed: Boolean(page?.indexable && merchantVariant(row) && merchantShipping(row).available && absoluteImage(image)),
    approved: row.merchant_approved, pickup: row.pickup_available, delivery: row.delivery_available
  };
}
