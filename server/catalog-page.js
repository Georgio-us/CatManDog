import { products, catalogProducts } from '../data.js';
import { applyServerCatalog } from '../server-prices.js';
import { catalogBatchSize, catalogShownCount, filterCatalog, normalizeCatalogParams } from '../catalog-listing.js';
import { catalogPrice, hasVariants, resolveVariant, storefrontPrice } from '../variants.js';
import { seoProducts, seoProductForId } from '../seo-products.js';
import { seoCategories } from '../seo-categories.js';
import { renderCatFoodListingCard } from '../cat-food-storefront.js';
import { intlLocale, translateFor } from '../locale.js';
import { storefrontHref } from '../storefront-language-routes.js';
import { storefrontPageCopy } from '../storefront-language-copy.js';
import { localizedProductCopy } from './storefront-language.js';

const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export function renderCatalogFirstPage(entries, language, query, shoppingLinks) {
  const params = normalizeCatalogParams(new URLSearchParams(query));
  const copy = text => translateFor(text, language);
  const money = new Intl.NumberFormat(intlLocale(language),
    { style: 'currency', currency: 'EUR', currencyDisplay: 'narrowSymbol' });
  let items = catalogProducts;
  if (entries) {
    // The browser and the initial document use the same live assortment and merchandising.
    // Hydration mutates its inputs, so use fresh objects for every server request.
    items = [];
    applyServerCatalog(structuredClone(products), items, entries);
  }
  const exact = new Map();
  const list = filterCatalog(items, params, { translate: copy, language: intlLocale(language), matchedVariants: exact });
  const shown = catalogShownCount(params, list.length);
  const hrefFor = (path, query) => storefrontHref(path, language) + (query?.size ? `?${query}` : '');
  const cards = list.slice(0, shown).map((product, index) => {
    const featured = exact.get(product.id);
    const sku = featured || resolveVariant(product);
    const single = featured ? storefrontPrice(sku) : null;
    const { min, max } = featured ? { min: single, max: single } : catalogPrice(product);
    const price = min === null ? copy('Цена уточняется') :
      min === max ? money.format(min) : `${money.format(min)} - ${money.format(max)}`;
    const path = seoProductForId(product.id)?.path || `/#/product/${encodeURIComponent(product.id)}`;
    const variantQuery = featured && new URLSearchParams({ variant: sku.id });
    const label = featured ? copy(sku.label || '') :
      hasVariants(product) && product.variants.length === 1 ? copy(sku.label || '') : product.brand;
    return renderCatFoodListingCard({
      href: hrefFor(path, variantQuery), id: product.id, name: localizedProductCopy(product, language).name,
      image: (featured || product.brand === 'Royal Canin' ? sku?.image || product.image : product.image)?.src,
      label: label || '', price, eager: index < 4
    });
  }).join('');
  const petLinks = [['', 'Все питомцы'], ['cat', 'Для кошек'], ['dog', 'Для собак']].map(([value, name]) => {
    const petQuery = new URLSearchParams(params);
    petQuery.delete('shown');
    if (value) petQuery.set('pet', value);
    else petQuery.delete('pet');
    const active = (params.get('pet') || '') === value;
    return `<a class="pill${active ? ' active' : ''}" href="${escape(hrefFor('/catalogo', petQuery))}"${active ? ' aria-current="page"' : ''}>${escape(copy(name))}</a>`;
  }).join('');
  const categories = seoCategories.filter(category => category.indexable).map(category =>
    `<a class="filter-category" href="${escape(hrefFor(category.path))}">${escape(storefrontPageCopy(category.path, language)?.[0] || category.title)}</a>`).join('');
  const names = new Map(products.map(product => [product.id, product]));
  const directory = seoProducts.filter(product => product.indexable && product.categoryPath === '/catalogo')
    .map(item => {
      const product = names.get(item.id);
      const name = product && localizedProductCopy(product, language).name;
      return name ? `<li><a href="${escape(hrefFor(item.path))}">${escape(name)}</a></li>` : '';
    }).join('');
  const [heading, description] = storefrontPageCopy('/catalogo', language);
  const more = new URLSearchParams(params);
  more.set('shown', String(Math.min(shown + catalogBatchSize, list.length)));
  return `<div class="page" data-catalog-initial>
    <h1 class="page-title">${escape(heading)}</h1><p class="lead">${escape(description)}</p>
    ${shoppingLinks}<div class="catalog-toolbar"><div class="pet-tabs">${petLinks}</div></div>
    <div class="catalog-layout">
      <aside class="filters"><h3>${escape(copy('Категории'))}</h3><div class="catalog-category-list">${categories}</div></aside>
      <div><p class="results-count">${escape(copy(`Показано ${shown} из ${list.length}`))}</p>
        <div class="product-grid" id="catalog-grid">${cards || `<p>${escape(copy('Пока ничего не нашлось'))}</p>`}</div>
        ${shown < list.length ? `<div class="home-catalog-more"><a class="button button-secondary" href="${escape(hrefFor('/catalogo', more))}">${escape(copy('Посмотреть ещё'))}</a></div>` : ''}
      </div>
    </div>
    <details class="catalog-initial-directory"><summary>${escape(copy('Все товары'))}</summary><ul>${directory}</ul></details>
  </div>`;
}
