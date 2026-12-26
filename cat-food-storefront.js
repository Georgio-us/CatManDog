import { deliveryBadge } from './delivery-display.js';
import { preferOfferRows } from './sku-offers.js';
import { storefrontHref } from './storefront-language-routes.js';

export const catFoodPath = '/catalogo/gatos/comida';
export const valenciaCatFoodPath = '/valencia/comida-para-gatos';
export const catFoodCategoryPaths = {
  dry: '/catalogo/gatos/pienso-seco',
  wet: '/catalogo/gatos/comida-humeda'
};

const copy = {
  en: {
    home: "Home", catalog: "Shop", national: "Cat food",
    local: "Cat food with delivery in Valencia",
    nationalTitle: "Buy cat food online in Spain",
    localTitle: "Buy cat food with home delivery in Valencia",
    nationalDescription: "Compare dry and wet cat food by brand, pack size and price. Delivery throughout Spain, including the islands, Ceuta and Melilla.",
    localDescription: "Shop dry and wet cat food with home delivery in Valencia. In stock? Order before 17:00 for delivery today or from 17:00 for delivery tomorrow. Allow 2-3 working days if we need to restock.",
    intro: "Compare brands, pack sizes and prices. Open a category to see the full range.",
    shipping: "We deliver to mainland Spain, the Balearic and Canary Islands, Ceuta and Melilla. Enter your address at checkout to see delivery options, prices and estimated times.",
    timing: "Valencia · In stock? Order before 17:00 for delivery today or from 17:00 for delivery tomorrow. Allow 2-3 working days if we need to restock.",
    localShipping: "Delivery in Valencia costs €4.99 and is free on orders of €99 or more after discounts, regardless of weight.",
    details: "Delivery conditions",
    toLocal: "Cat food delivery in Valencia",
    seeProducts: "View products",
    dry: "Dry food for cats", wet: "Wet cat food",
    allDry: "See all dry food", allWet: "See all wet food",
    empty: "We cannot show products available in this section right now."
  },
  es: {
    home: 'Inicio', catalog: 'Catálogo', national: 'Comida para gatos',
    local: 'Comida para gatos con entrega en Valencia',
    nationalTitle: 'Comprar comida para gatos online en España',
    localTitle: 'Comprar comida para gatos en Valencia con entrega a domicilio',
    nationalDescription: 'Compra pienso seco y comida húmeda para gatos. Compara marcas, formatos y precios con envío a la península, las islas, Ceuta y Melilla.',
    localDescription: 'Compra pienso y comida húmeda para gatos en Valencia. València · en stock, entrega hoy si pides antes de las 17:00 o mañana a partir de las 17:00. Con reposición, 2-3 días laborables.',
    intro: 'Compara marcas, formatos y precios de esta selección. Abre cada categoría para ver su catálogo completo.',
    shipping: 'Enviamos a la península, las islas, Ceuta y Melilla. Introduce tu dirección al tramitar el pedido para ver las opciones, el coste y el plazo aplicables.',
    timing: 'València · en stock, entrega hoy si pides antes de las 17:00 o mañana a partir de las 17:00. Con reposición, 2-3 días laborables',
    localShipping: 'La entrega en València cuesta 4,99 €. Es gratuita a partir de 99 € en productos tras descuentos, independientemente del peso.',
    details: 'Condiciones de entrega',
    toLocal: 'Entrega de comida para gatos en Valencia',
    seeProducts: 'Ver productos',
    dry: 'Pienso seco para gatos', wet: 'Comida húmeda para gatos',
    allDry: 'Ver todo el pienso seco', allWet: 'Ver toda la comida húmeda',
    empty: 'Ahora mismo no podemos mostrar productos disponibles en esta sección.'
  },
  ru: {
    home: 'Главная', catalog: 'Каталог', national: 'Корм для кошек',
    local: 'Корм для кошек с доставкой по Валенсии',
    nationalTitle: 'Купить корм для кошек с доставкой по Испании',
    localTitle: 'Купить корм для кошек в Валенсии с доставкой на дом',
    nationalDescription: 'Сухой и влажный корм для кошек с доставкой по материковой Испании, на острова, в Сеуту и Мелилью. Сравните бренды, фасовки и цены.',
    localDescription: 'Сухой и влажный корм для кошек с доставкой по Валенсии. Валенсия · со склада до 17:00 доставим сегодня, с 17:00 завтра. При обычной закупке 2-3 рабочих дня.',
    intro: 'Сравните бренды, фасовки и цены в подборке. Чтобы увидеть весь ассортимент, откройте нужную категорию.',
    shipping: 'Доставляем по материковой Испании, на острова, в Сеуту и Мелилью. Укажите адрес при оформлении, чтобы увидеть доступные варианты доставки, стоимость и срок.',
    timing: 'Валенсия · со склада до 17:00 доставим сегодня, с 17:00 завтра. При обычной закупке 2-3 рабочих дня',
    localShipping: 'По Валенсии доставка стоит 4,99 €. При сумме товаров от 99 € после скидок доставка бесплатна независимо от веса.',
    details: 'Условия доставки',
    toLocal: 'Доставка корма для кошек по Валенсии',
    seeProducts: 'К товарам',
    dry: 'Сухой корм для кошек', wet: 'Влажный корм для кошек',
    allDry: 'Весь сухой корм', allWet: 'Весь влажный корм',
    empty: 'Сейчас не удалось показать доступные товары в этом разделе.'
  },
  uk: {
    home: 'Головна', catalog: 'Каталог', national: 'Корм для котів',
    local: 'Корм для котів із доставкою у Валенсії',
    nationalTitle: 'Купити корм для котів із доставкою по Іспанії',
    localTitle: 'Купити корм для котів у Валенсії з доставкою додому',
    nationalDescription: 'Сухий і вологий корм для котів із доставкою по материковій Іспанії, на острови, до Сеути й Мелільї. Порівняйте бренди, фасування й ціни.',
    localDescription: 'Сухий і вологий корм для котів із доставкою у Валенсії. Валенсія · зі складу до 17:00 доставимо сьогодні, з 17:00 завтра. За звичайної закупівлі 2-3 робочі дні.',
    intro: 'Порівняйте бренди, фасування й ціни в добірці. Щоб побачити весь асортимент, відкрийте потрібну категорію.',
    shipping: 'Доставляємо по материковій Іспанії, на острови, до Сеути й Мелільї. Вкажіть адресу під час оформлення, щоб побачити доступні варіанти доставки, вартість і термін.',
    timing: 'Валенсія · зі складу до 17:00 доставимо сьогодні, з 17:00 завтра. За звичайної закупівлі 2-3 робочі дні',
    localShipping: 'Доставка у Валенсії коштує 4,99 €. Від 99 € за товари після знижок доставка безплатна незалежно від ваги.',
    details: 'Умови доставки',
    toLocal: 'Доставка корму для котів у Валенсії',
    seeProducts: 'До товарів',
    dry: 'Сухий корм для котів', wet: 'Вологий корм для котів',
    allDry: 'Увесь сухий корм', allWet: 'Увесь вологий корм',
    empty: 'Наразі не вдалося показати доступні товари в цьому розділі.'
  }
};

const escape = value => String(value).replace(/[&<>"']/gu, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function catFoodPage(path, language) {
  if (path !== catFoodPath && path !== valenciaCatFoodPath) return null;
  const text = copy[language];
  const local = path === valenciaCatFoodPath;
  return { path, local, text, heading: local ? text.local : text.national,
    title: `${local ? text.localTitle : text.nationalTitle} | CatManDog`,
    description: local ? text.localDescription : text.nationalDescription };
}

export function catFoodAssortment(rows, local) {
  const groups = { dry: [], wet: [] };
  const families = new Set();
  for (const row of preferOfferRows(rows)) {
    if (!row.deliveryAvailable || row.category !== 'Корм' || !['cat', 'both'].includes(row.pet) ||
        !Object.hasOwn(groups, row.food_type) || families.has(row.product_id)) continue;
    groups[row.food_type].push(row);
    families.add(row.product_id);
  }
  for (const type of Object.keys(groups)) {
    const rowsByPriority = groups[type].sort((a, b) => (b.display_priority || 0) - (a.display_priority || 0));
    if (local) {
      // Surface a choice of brands before filling remaining slots with other recipes.
      const byBrand = new Map();
      for (const row of rowsByPriority) {
        if (!byBrand.has(row.brand)) byBrand.set(row.brand, row);
      }
      groups[type] = [...new Set([...byBrand.values(), ...rowsByPriority])].slice(0, 4);
    } else {
      groups[type] = rowsByPriority.slice(0, 12);
    }
  }
  return groups;
}

export function foodDeliveryCopy(language) {
  const { home, catalog, shipping, timing, localShipping, details, empty } = copy[language];
  return { home, catalog, shipping, timing, localShipping, details, empty };
}

export function renderFoodShelves(categoryPaths, text, language, groups, renderCard) {
  return Object.entries(categoryPaths).map(([type, categoryPath]) => {
    const cards = groups[type].map(renderCard).join('');
    const linkText = type === 'dry' ? text.allDry : text.allWet;
    return `<section class="cat-food-shelf" id="cat-food-${type}" aria-labelledby="cat-food-${type}-title">
      <div class="cat-food-shelf-heading"><h2 id="cat-food-${type}-title">${text[type]}</h2>${categoryPath ? `<a class="text-link" href="${storefrontHref(categoryPath, language)}">${linkText}</a>` : ''}</div>
      ${cards ? `<div class="product-grid">${cards}</div>` : `<p>${text.empty}</p>`}
    </section>`;
  }).join('');
}

export function renderCatFoodPage(page, language, groups, renderCard) {
  const { path, local, text, heading } = page;
  const href = path => storefrontHref(path, language);
  return `<div class="page cat-food-storefront">
    <div class="breadcrumbs"><a href="${href('/')}">${text.home}</a><span>/</span><a href="${href('/catalogo')}">${text.catalog}</a><span>/</span>${local ? `<a href="${href(catFoodPath)}">${text.national}</a><span>/</span>` : ''}<span aria-current="page">${heading}</span></div>
    <header class="cat-food-intro${local ? ' cat-food-intro-local' : ''}">
      <h1 class="page-title">${heading}</h1>
      ${local ? `<p class="cat-food-timing">${text.timing}</p><a class="button" href="${href(path)}#cat-food-products">${text.seeProducts}</a>` : `<p class="lead">${text.intro}</p>`}
      <p class="cat-food-shipping">${local ? text.localShipping : text.shipping}</p>
      <a class="text-link" href="${href('/#/info/delivery')}">${text.details}</a>
    </header>
    <nav class="catalog-food-links" id="cat-food-products" aria-label="${heading}">
      <a class="pill" href="${href(path)}#cat-food-dry">${text.dry}</a>
      <a class="pill" href="${href(path)}#cat-food-wet">${text.wet}</a>
    </nav>
    ${renderFoodShelves(catFoodCategoryPaths, text, language, groups, renderCard)}
  </div>`;
}

export function renderCatFoodListingCard({ href, image, name, label, price, id, sku, offerPercent, regular, availability, language, eager = false }) {
  const statusTag = deliveryBadge(availability, language, escape);
  return `<article class="product-card real-product-card cat-food-ssr-card"${sku ? ` data-listing-sku="${escape(sku)}"` : ''}>
    <a class="cat-food-ssr-product" data-product-id="${escape(id)}" href="${escape(href)}">
      ${image ? `<div class="product-media">${statusTag}${offerPercent ? `<span class="offer-badge">-${escape(offerPercent)}%</span>` : ''}<img src="${escape(image)}" loading="${eager ? 'eager' : 'lazy'}" alt="" width="360" height="360"></div>` : ''}
      <div class="product-card-body">${image ? '' : statusTag}<h3 class="product-name">${escape(name)}</h3><p>${escape(label)}</p><strong class="product-price">${escape(price)}${regular ? ` <del class="offer-regular">${escape(regular)}</del>` : ''}</strong></div>
    </a>
  </article>`;
}
