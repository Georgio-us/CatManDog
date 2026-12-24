import { collectionForProduct } from './catalog-collections.js';
import { accessoryPage, accessoryPathForProduct } from './accessory-storefronts.js';
import { foodDeliveryCopy, catFoodPage, catFoodPath } from './cat-food-storefront.js';
import { commercialFoodPage, dogFoodPath } from './commercial-food-storefronts.js';
import { catalogGroup } from './catalog-listing.js';
import { homeGroups } from './home-catalog.js';
import { translateFor } from './locale.js';
import { seoCategoryForPath, seoCategoryPath } from './seo-categories.js';
import { storefrontPageCopy } from './storefront-language-copy.js';
import { storefrontHref } from './storefront-language-routes.js';

// Release eligibility belongs to seo-products. Navigation also uses the current catalog taxonomy.
export function productSection(entry, product) {
  if (!product || entry.categoryPath !== '/catalogo') return entry.categoryPath;
  const accessory = accessoryPathForProduct(entry.id);
  if (accessory) return accessory;
  const group = catalogGroup(product);
  if (group === 'wet-food' && product.pet === 'dog') return dogFoodPath;
  return seoCategoryPath(product.pet, group) || '/catalogo';
}

export function productTrail(entry, product, language, name) {
  const { home, catalog } = foodDeliveryCopy(language);
  const items = [];
  const add = (path, label) => items.push({ href: storefrontHref(path, language), label });
  add('/', home);
  if (product?.giftBoxType) {
    const dog = product.pet === 'dog';
    const labels = {es:['Regalos para gatos','Regalos para perros'],ru:['Подарки для кошек','Подарки для собак'],uk:['Подарунки для котів','Подарунки для собак']};
    add(dog ? '/regalos/perros' : '/regalos/gatos', (labels[language] || labels.es)[Number(dog)]);
    return [...items, {label:name}];
  }
  add('/catalogo', catalog);
  const section = productSection(entry, product);
  const category = seoCategoryForPath(section);
  if (category) {
    if (['dry-food', 'wet-food'].includes(category.group)) {
      if (category.pet === 'cat') add(catFoodPath, catFoodPage(catFoodPath, language).heading);
      else add(dogFoodPath, commercialFoodPage(dogFoodPath, language).text.heading);
    }
    add(section, storefrontPageCopy(section, language)?.[0] || category.title);
  } else if (section !== '/catalogo') {
    const page = accessoryPage(section, language) || commercialFoodPage(section, language);
    add(section, page.text.heading);
  } else if (product && !product.giftBoxType) {
    const group = homeGroups.find(item => item.id === catalogGroup(product));
    if (group) {
      const query = new URLSearchParams();
      if (['dog', 'cat'].includes(product.pet)) query.set('pet', product.pet);
      query.set('group', group.id);
      const collection = collectionForProduct(group.id, entry.id);
      if (collection) query.set('feature', collection.id);
      add('/catalogo?' + query, collection?.[language] || translateFor(group.label, language));
    }
  }
  items.push({ label: name });
  return items;
}

export function productBreadcrumbs(items, escape) {
  if (items.some(item => item.returnIndex !== undefined)) {
    const links = items.map(({label,href,returnIndex}) => href
      ? `<a href="${escape(href)}"${returnIndex === undefined ? '' : ` data-product-return="${returnIndex}"`}>${escape(label)}</a>`
      : `<span aria-current="page">${escape(label)}</span>`);
    return `<div class="breadcrumbs" data-no-translate>${links.join('<span aria-hidden="true">/</span>')}</div>`;
  }
  const crumbs = items.map(({ label, href }, index) => {
    const name = `<span itemprop="name">${escape(label)}</span>`;
    const content = href
      ? `<a itemprop="item" href="${escape(href)}">${name}</a>`
      : `<span aria-current="page">${name}</span>`;
    return `<span itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">${content}<meta itemprop="position" content="${index + 1}"></span>`;
  });
  return `<div class="breadcrumbs" data-no-translate itemscope itemtype="https://schema.org/BreadcrumbList">${crumbs.join('<span aria-hidden="true">/</span>')}</div>`;
}
