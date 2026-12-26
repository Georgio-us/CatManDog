import { catalogHeading } from '../catalog-heading.js';
import { catalogControls, priceFilter, discountFilter, selectedLabel } from '../catalog-controls.js';
import { homeGroups } from '../home-catalog.js';
import { homeShortcutLanding } from '../home-shortcuts.js';
import { litterDeliveryNotice } from '../delivery-page.js';
import { products, catalogProducts, categories } from '../data.js';
import { applyServerCatalog } from '../server-prices.js';
import { catalogBatchSize, catalogCategories, catalogShownCount, categoryLabel, filterCatalog, normalizeCatalogParams } from '../catalog-listing.js';
import { listingAvailability, stockedListingVariant } from '../storefront-availability.js';
import { snapshots, catalogPrice, hasVariants, resolveVariant, storefrontPrice } from '../variants.js';
import { seoProducts, seoProductForId } from '../seo-products.js';
import { renderCatFoodListingCard } from '../cat-food-storefront.js';
import { intlLocale, translateFor } from '../locale.js';
import { storefrontHref } from '../storefront-language-routes.js';
import { storefrontPageCopy } from '../storefront-language-copy.js';
import { localizedProductCopy } from './storefront-language.js';

const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

// Build the same shelf order as the browser without mutating the shared boot catalog.
export function listingProducts(entries) {
  if (!entries) return catalogProducts;
  const items = [];
  applyServerCatalog(structuredClone(products), items, entries);
  return items;
}

export function renderCatalogFirstPage(entries, language, query, landing = null) {
  const params = normalizeCatalogParams(new URLSearchParams(query));
  const copy = text => translateFor(text, language);
  const money = new Intl.NumberFormat(intlLocale(language),
    { style: 'currency', currency: 'EUR', currencyDisplay: 'narrowSymbol' });
  const items = listingProducts(entries);
  const { category, pick } = landing || {};
  if (category) {
    params.set('pet', category.pet);
    params.set('group', category.group);
  }
  const exact = new Map();
  const list = filterCatalog(items, params, { translate: copy, language: intlLocale(language), matchedVariants: exact });
  const shown = catalogShownCount(params, list.length);
  const hrefFor = (path, query) => storefrontHref(path, language) + (query?.size ? `?${query}` : '');
  const renderCard = (product, index = 0) => {
    const stocked = !exact.has(product.id) && product.variants?.length > 1 && stockedListingVariant(product);
    const featured = exact.get(product.id) || (stocked ? (stocked.offerPercent ? stocked : null)
      : product.variants?.find(v => v.offerPercent) || (product.offerPercent ? product : null));
    const sku = featured || stocked || resolveVariant(product);
    const single = featured ? storefrontPrice(sku) : null;
    const { min, max } = featured ? { min: single, max: single } : catalogPrice(product);
    const price = min === null ? copy('Цена уточняется') :
      min === max ? money.format(min) : `${money.format(min)} - ${money.format(max)}`;
    const path = seoProductForId(product.id)?.path || `/#/product/${encodeURIComponent(product.id)}`;
    const variantQuery = (featured || stocked) && new URLSearchParams({ variant: sku.id });
    const label = featured ? copy(sku.label || '') :
      hasVariants(product) && product.variants.length === 1 ? copy(sku.label || '') : product.brand;
    return renderCatFoodListingCard({
      href: hrefFor(path, variantQuery), id: product.id, name: language === 'en' ? catalogHeading(product.id, language, product.name) : localizedProductCopy(product, language).name,
      image: (featured || stocked || product.brand === 'Royal Canin' ? sku?.image || product.image : product.image)?.src,
      offerPercent: sku?.offerPercent, regular: sku?.offerPercent ? money.format(sku.regularPriceCents / 100) : null,
      availability: entries ? listingAvailability(product, featured || stocked ? [sku] : snapshots(product), language) : null,
      language, label: label || '', price, eager: index < 4
    });
  };
  if (pick) {
    const localized = items.filter(item => seoProductForId(item.id)).map(item => ({
      ...item, name: localizedProductCopy(item, language).name
    }));
    let position = 0;
    return homeShortcutLanding(localized, pick.pet, {
      language, escape, card: product => renderCard(product, position++), hrefFor,
      icon: () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>',
      crumbs: title => `<div class="breadcrumbs"><a href="${hrefFor('/')}">${escape(copy('Главная'))}</a><span>/</span><span>${escape(title)}</span></div>`
    });
  }
  const cards = list.slice(0, shown).map(renderCard).join('');
  const pet = params.get('pet');
  const scoped = pet === 'cat' || pet === 'dog';
  const petLinks = scoped ? '' : [['', 'Все питомцы'], ['cat', 'Для кошек'], ['dog', 'Для собак']].map(([value, name]) => {
    const petQuery = new URLSearchParams(params);
    petQuery.delete('shown');
    if (value) petQuery.set('pet', value);
    else petQuery.delete('pet');
    const active = (params.get('pet') || '') === value;
    return `<a class="pill${active ? ' active' : ''}" href="${escape(hrefFor('/catalogo', petQuery))}"${active ? ' aria-current="page"' : ''}>${escape(copy(name))}</a>`;
  }).join('');
  const categoryLinks = ['', ...catalogCategories(items, categories, scoped ? pet : null)].map(category => {
    const categoryQuery = new URLSearchParams(params);
    for (const key of ['shown', 'foodType', 'brand', 'group', 'feature', 'maxPrice']) categoryQuery.delete(key);
    if (category) categoryQuery.set('category', category);
    else categoryQuery.delete('category');
    const active = (params.get('category') || '') === category;
    return `<a class="filter-category${active ? ' active' : ''}" href="${escape(hrefFor('/catalogo', categoryQuery))}"${active ? ' aria-current="page"' : ''}>${escape(copy(categoryLabel(category || 'Все товары')))}</a>`;
  }).join('');
  const names = new Map(products.map(product => [product.id, product]));
  const liveIds = entries && new Set(entries.map(row => row.product_id));
  const directory = scoped ? '' : seoProducts.filter(product => product.indexable &&
    (!liveIds || liveIds.has(product.id)) && product.categoryPath === '/catalogo')
    .map(item => {
      const product = names.get(item.id);
      const name = product && localizedProductCopy(product, language).name;
      return name ? `<li><a href="${escape(hrefFor(item.path))}">${escape(name)}</a></li>` : '';
    }).join('');
  const [heading, description] = storefrontPageCopy(category?.path || '/catalogo', language) ||
    [category.title, category.intro];
  const remaining = category ? list.slice(shown).map(product => {
    const item = seoProductForId(product.id);
    return item?.indexable ? `<li><a href="${escape(hrefFor(item.path))}">${escape(localizedProductCopy(product, language).name)}</a></li>` : '';
  }).join('') : '';
  const directoryLinks = directory || remaining;
  const priceMax = Math.max(100, Math.ceil(Math.max(0, ...items.map(item => catalogPrice(item).max || 0)) / 10) * 10);
  const limit = Number(params.get('maxPrice')) || priceMax;
  const group = homeGroups.find(item => item.id === params.get('group'));
  const selection = group ? `<div class="catalog-applied"><span>${selectedLabel[language]}: ${escape(copy(group.label))}</span><a href="${hrefFor('/catalogo', new URLSearchParams({pet}))}">${escape(copy('Сбросить'))}</a></div>` : '';
  const more = new URLSearchParams(params);
  more.set('shown', String(Math.min(shown + catalogBatchSize, list.length)));
  return `<div class="page" data-catalog-initial>
    ${scoped ? `<div class="breadcrumbs"><a href="${hrefFor('/')}">${escape(copy('Главная'))}</a><span>/</span><a href="${hrefFor('/catalogo')}">${escape(copy('Каталог'))}</a></div>` : ''}
    <h1 class="page-title">${escape(scoped && !category ? copy(pet === 'dog' ? 'Для собак' : 'Для кошек') : heading)}</h1>
    ${category ? `<p class="lead">${escape(description)}</p>` : ''}
    ${category?.group === 'litter' ? litterDeliveryNotice(language) : ''}
    ${scoped ? '' : `<p class="lead">${escape(description)}</p>`}
    <div class="catalog-toolbar">${scoped ? '' : `<div class="pet-tabs">${petLinks}</div>`}${catalogControls(params,copy,escape,hrefFor('/catalogo'),true)}</div>
    <div class="catalog-layout">
      <aside class="filters">${discountFilter('catalog',params.get('offers')==='1',language,true)}<h3>${escape(copy('Категории'))}</h3><div class="catalog-category-list">${categoryLinks}</div>${priceFilter(limit,priceMax,money.format,copy,true)}</aside>
      <div>${selection}<p class="results-count">${escape(copy(`Показано ${shown} из ${list.length}`))}</p>
        <div class="product-grid" id="catalog-grid">${cards || `<p>${escape(copy('Пока ничего не нашлось'))}</p>`}</div>
        ${shown < list.length ? `<div class="home-catalog-more"><a class="button button-secondary" href="${escape(hrefFor(category?.path || '/catalogo', more))}">${escape(copy('Посмотреть ещё'))}</a></div>` : ''}
      </div>
    </div>
    ${directoryLinks ? `<details class="catalog-initial-directory"><summary>${escape(copy('Все товары'))}</summary><ul>${directoryLinks}</ul></details>` : ''}
  </div>`;
}
