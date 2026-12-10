import { storefrontHref } from './storefront-language-routes.js';
import { brandFoodAssortment, renderBrandFoodShelf } from './brand-food-shelf.js';

export const catFoodPath = '/catalogo/gatos/comida';
export const valenciaCatFoodPath = '/valencia/comida-para-gatos';
export const catFoodCategoryPaths = {
  dry: '/catalogo/gatos/pienso-seco',
  wet: '/catalogo/gatos/comida-humeda'
};

const copy = {
  es: {
    home: 'Inicio', catalog: 'Catálogo', national: 'Comida para gatos',
    local: 'Comida para gatos con entrega en Valencia',
    nationalTitle: 'Comprar comida para gatos online en España',
    localTitle: 'Comprar comida para gatos en Valencia con entrega a domicilio',
    nationalDescription: 'Compra pienso seco y comida húmeda para gatos. Compara marcas, formatos y precios con envío a la península, las islas, Ceuta y Melilla.',
    localDescription: 'Compra pienso y comida húmeda para gatos en Valencia. Entrega habitual en 24-48 horas tras el pago. Entrega urgente previa confirmación.',
    intro: 'Compara marcas, formatos y precios de esta selección. Abre cada categoría para ver su catálogo completo.',
    shipping: 'Enviamos a la península, las islas, Ceuta y Melilla. Introduce tu dirección al tramitar el pedido para ver las opciones, el coste y el plazo aplicables.',
    timing: 'Entrega habitual en 24-48 horas tras el pago',
    localShipping: 'La entrega urgente se acuerda tras confirmar la dirección y la disponibilidad. El coste y las opciones de entrega para tu dirección se muestran al tramitar el pedido.',
    details: 'Condiciones de entrega',
    toLocal: 'Entrega de comida para gatos en Valencia',
    toNational: 'Ver toda la comida para gatos con envío en España',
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
    localDescription: 'Сухой и влажный корм для кошек с доставкой по Валенсии. Стандартная доставка за 24-48 часов после оплаты. Срочная доставка по согласованию.',
    intro: 'Сравните бренды, фасовки и цены в подборке. Чтобы увидеть весь ассортимент, откройте нужную категорию.',
    shipping: 'Доставляем по материковой Испании, на острова, в Сеуту и Мелилью. Укажите адрес при оформлении, чтобы увидеть доступные варианты доставки, стоимость и срок.',
    timing: 'Стандартная доставка за 24-48 часов после оплаты',
    localShipping: 'Срочную доставку согласуем после проверки адреса и доступности. Стоимость и варианты доставки по вашему адресу увидите при оформлении заказа.',
    details: 'Условия доставки',
    toLocal: 'Доставка корма для кошек по Валенсии',
    toNational: 'Весь корм для кошек с доставкой по Испании',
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
    localDescription: 'Сухий і вологий корм для котів із доставкою у Валенсії. Стандартна доставка за 24-48 годин після оплати. Термінова доставка за погодженням.',
    intro: 'Порівняйте бренди, фасування й ціни в добірці. Щоб побачити весь асортимент, відкрийте потрібну категорію.',
    shipping: 'Доставляємо по материковій Іспанії, на острови, до Сеути й Мелільї. Вкажіть адресу під час оформлення, щоб побачити доступні варіанти доставки, вартість і термін.',
    timing: 'Стандартна доставка за 24-48 годин після оплати',
    localShipping: 'Термінову доставку погодимо після перевірки адреси й доступності. Вартість і варіанти доставки за вашою адресою побачите під час оформлення замовлення.',
    details: 'Умови доставки',
    toLocal: 'Доставка корму для котів у Валенсії',
    toNational: 'Увесь корм для котів із доставкою по Іспанії',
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

export function catFoodNavigation(language, currentPath) {
  const text = copy[language];
  const pages = [[catFoodPath, text.national], [valenciaCatFoodPath, text.toLocal]];
  return pages.filter(([path]) => path !== currentPath).map(([path, label]) =>
    `<a class="pill" data-no-translate href="${storefrontHref(path, language)}">${label}</a>`).join('');
}

export function catFoodAssortment(rows, local) {
  if (!local) return brandFoodAssortment(rows, 'cat');
  const groups = { dry: [], wet: [] };
  const families = new Set();
  for (const row of rows) {
    if (!row.deliveryAvailable || row.category !== 'Корм' || !['cat', 'both'].includes(row.pet) ||
        !Object.hasOwn(groups, row.food_type) || families.has(row.product_id)) continue;
    groups[row.food_type].push(row);
    families.add(row.product_id);
  }
  for (const type of Object.keys(groups)) {
    const rowsByPriority = groups[type].sort((a, b) => (b.display_priority || 0) - (a.display_priority || 0));
    const byBrand = new Map();
    for (const row of rowsByPriority) {
      if (!byBrand.has(row.brand)) byBrand.set(row.brand, row);
    }
    groups[type] = [...new Set([...byBrand.values(), ...rowsByPriority])].slice(0, 4);
  }
  return groups;
}

export function foodDeliveryCopy(language) {
  const { home, catalog, shipping, timing, localShipping, details, empty } = copy[language];
  return { home, catalog, shipping, timing, localShipping, details, empty };
}

export function renderFoodShelves(categoryPaths, text, language, groups, renderCard) {
  return Object.entries(categoryPaths).map(([type, categoryPath]) => {
    const cards = groups[type].map(row => renderCard(row)).join('');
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
  const related = local ? [catFoodPath, text.toNational] : [valenciaCatFoodPath, text.toLocal];
  return `<div class="page cat-food-storefront">
    <div class="breadcrumbs"><a href="${href('/')}">${text.home}</a><span>/</span><a href="${href('/catalogo')}">${text.catalog}</a><span>/</span>${local ? `<a href="${href(catFoodPath)}">${text.national}</a><span>/</span>` : ''}<span aria-current="page">${heading}</span></div>
    <header class="cat-food-intro${local ? ' cat-food-intro-local' : ''}">
      <h1 class="page-title">${heading}</h1>
      ${local ? `<p class="cat-food-timing">${text.timing}</p><a class="button" href="${href(path)}#cat-food-products">${text.seeProducts}</a>` : `<p class="lead">${text.intro}</p>`}
      <p class="cat-food-shipping">${local ? text.localShipping : text.shipping}</p>
      <a class="text-link" href="${href('/#/info/delivery')}">${text.details}</a>
    </header>
    <nav class="catalog-food-links" id="cat-food-products" aria-label="${heading}">
      <a class="pill" href="${local ? `${href(path)}#cat-food-dry` : href(catFoodCategoryPaths.dry)}">${local ? text.dry : text.allDry}</a>
      <a class="pill" href="${local ? `${href(path)}#cat-food-wet` : href(catFoodCategoryPaths.wet)}">${local ? text.wet : text.allWet}</a>
      <a class="pill" href="${href(related[0])}">${related[1]}</a>
      ${page.collectionLink || ''}
    </nav>
    ${local ? renderFoodShelves(catFoodCategoryPaths, text, language, groups, renderCard)
      : renderBrandFoodShelf(groups, language, text.empty, renderCard)}
  </div>`;
}

export function renderCatFoodListingCard({ href, image, name, label, price, id, anchor, format }) {
  return `<article class="product-card real-product-card cat-food-ssr-card"${anchor ? ` id="${escape(anchor)}"` : ''}>
    <a class="cat-food-ssr-product" data-product-id="${escape(id)}" href="${escape(href)}">
      ${image ? `<div class="product-media"><img src="${escape(image)}" loading="lazy" alt="" width="360" height="360"></div>` : ''}
      <div class="product-card-body"><h3 class="product-name">${escape(name)}</h3><p>${format ? `${escape(format)} · ` : ''}${escape(label)}</p><strong class="product-price">${escape(price)}</strong></div>
    </a>
  </article>`;
}
