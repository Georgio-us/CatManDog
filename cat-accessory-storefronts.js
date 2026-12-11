import { catsAtelierProducts } from './cats-atelier-products.js';
import { foodDeliveryCopy } from './cat-food-storefront.js';
import { storefrontHref } from './storefront-language-routes.js';

export const catToysPath = '/catalogo/gatos/juguetes';
export const catWindowShelvesPath = '/catalogo/gatos/estantes-ventana';

const windowShelves = new Set(catsAtelierProducts
  .filter(product => product.productType === 'window').map(product => product.id));

// The broader catalog group includes beds and furniture. Select the play assortment explicitly.
const catToys = new Set([
  'yagu-7517046', 'yagu-7517019', 'yagu-7517023-toy', 'yagu-7512843-toy',
  'yagu-7588782-studio', 'cmd-market-051', 'yagu-7514634', 'yagu-7514629',
  'yagu-7514626', 'yagu-7552371', 'yagu-7514968-studio', 'yagu-7521059-toy',
  'yagu-7521060-toy', 'yagu-7517033-toy', 'cmd-market-010', 'cmd-market-012', 'cmd-market-056'
]);
const assortment = { [catToysPath]: catToys, [catWindowShelvesPath]: windowShelves };
const copy = {
  es: {
    products: 'Productos',
    [catToysPath]: {
      heading: 'Juguetes para gatos', title: 'Comprar juguetes para gatos online en España',
      description: 'Compra cañas, ratones, pelotas, túneles y juegos interactivos para gatos. Compara los precios y pide con envío en España.',
      intro: 'Elige una caña para jugar juntos o explora ratones, pelotas y túneles para que tu gato juegue a su ritmo',
      timing: 'Plazos habituales tras el pago: 24-48 horas en València y Xirivella y 2-4 días laborables en la península'
    },
    [catWindowShelvesPath]: {
      heading: 'Estantes de ventana para gatos', title: 'Comprar estantes de ventana para gatos en España',
      description: 'Compara los estantes de ventana Cat’s Atelier de 60 y 75 cm. Elige el modelo para tu ventana y consulta el precio y el envío.',
      intro: 'Compara los modelos rectos y curvos de Cat’s Atelier. Antes de elegir, comprueba el ancho y la forma del marco de tu ventana',
      timing: 'Cat’s Atelier fabrica estas repisas por encargo. El plazo estimado es de 4 a 6 días laborables tras la confirmación.'
    }
  },
  ru: {
    products: 'Товары',
    [catToysPath]: {
      heading: 'Игрушки для кошек', title: 'Купить игрушки для кошек с доставкой по Испании',
      description: 'Удочки, мышки, мячики, игровые тоннели и интерактивные игрушки для кошек. Сравните цены и закажите с доставкой по Испании.',
      intro: 'Выберите удочку для совместной игры, мышку, мячик или тоннель для самостоятельных игр',
      timing: 'Обычные сроки после оплаты: 24-48 часов в Валенсии и Ширивелье, 2-4 рабочих дня по материковой Испании'
    },
    [catWindowShelvesPath]: {
      heading: 'Оконные полки для кошек', title: 'Купить оконную полку для кошки с доставкой по Испании',
      description: 'Сравните оконные полки Cat’s Atelier шириной 60 и 75 см. Выберите модель под своё окно и посмотрите цену и условия доставки.',
      intro: 'Сравните прямые и изогнутые полки Cat’s Atelier. Перед выбором проверьте ширину и форму рамы вашего окна.',
      timing: 'Cat’s Atelier изготавливает эти полки под заказ. Ориентировочный срок - 4-6 рабочих дней после подтверждения.'
    }
  },
  uk: {
    products: 'Товари',
    [catToysPath]: {
      heading: 'Іграшки для котів', title: 'Купити іграшки для котів із доставкою по Іспанії',
      description: 'Вудочки, мишки, м’ячики, ігрові тунелі та інтерактивні іграшки для котів. Порівняйте ціни й замовте з доставкою по Іспанії.',
      intro: 'Оберіть вудочку для спільної гри, мишку, м’ячик або тунель для самостійних ігор',
      timing: 'Звичайні строки після оплати: 24-48 годин у Валенсії та Ширивельї, 2-4 робочі дні в материковій Іспанії'
    },
    [catWindowShelvesPath]: {
      heading: 'Віконні полиці для котів', title: 'Купити віконну полицю для кота з доставкою по Іспанії',
      description: 'Порівняйте віконні полиці Cat’s Atelier завширшки 60 і 75 см. Оберіть модель для свого вікна й дізнайтеся ціну та умови доставки.',
      intro: 'Порівняйте прямі та вигнуті полиці Cat’s Atelier. Перед вибором перевірте ширину й форму рами вашого вікна.',
      timing: 'Cat’s Atelier виготовляє ці полиці під замовлення. Орієнтовний строк - 4-6 робочих днів після підтвердження.'
    }
  }
};

export function catAccessoryPage(path, language) {
  if (!Object.hasOwn(assortment, path)) return null;
  const text = copy[language][path];
  return { path, text, title: `${text.title} | CatManDog`, description: text.description };
}

export function catAccessoryRows(path, rows) {
  const available = new Map();
  const ids = assortment[path];
  for (const row of rows) {
    if (row.deliveryAvailable && ids.has(row.product_id) && !available.has(row.product_id))
      available.set(row.product_id, row);
  }
  return [...ids].flatMap(id => available.has(id) ? [available.get(id)] : []);
}

export function catAccessoryFooterLinks(language) {
  return Object.keys(assortment).map(path =>
    `<a data-no-translate href="${storefrontHref(path, language)}">${copy[language][path].heading}</a>`).join('');
}

export function renderCatAccessoryPage(page, language, rows, renderCard) {
  const { text } = page;
  const shared = foodDeliveryCopy(language);
  const links = path => storefrontHref(path, language);
  const cards = rows.map(renderCard).join('');
  return `<div class="page cat-food-storefront">
    <div class="breadcrumbs" data-no-translate><a href="${links('/')}">${shared.home}</a><span>/</span><a href="${links('/catalogo')}">${shared.catalog}</a><span>/</span><span aria-current="page">${text.heading}</span></div>
    <header class="cat-food-intro" data-no-translate>
      <h1 class="page-title">${text.heading}</h1>
      <p class="lead">${text.intro}</p>
      <p class="cat-food-shipping">${text.timing}</p>
      <p class="cat-food-shipping">${shared.shipping}</p>
      <a class="text-link" href="${links('/#/info/delivery')}">${shared.details}</a>
    </header>
    <section class="cat-food-shelf" aria-labelledby="accessory-products-title">
      <h2 class="visually-hidden" data-no-translate id="accessory-products-title">${copy[language].products}</h2>
      ${cards ? `<div class="product-grid">${cards}</div>` : `<p data-no-translate>${shared.empty}</p>`}
    </section>
  </div>`;
}
