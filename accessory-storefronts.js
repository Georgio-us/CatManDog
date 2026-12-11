import { catFountainsPath, catFountainCopy, catFountainSections } from './cat-fountain-storefront.js';
import { catsAtelierProducts } from './cats-atelier-products.js';
import { foodDeliveryCopy } from './cat-food-storefront.js';
import { storefrontHref } from './storefront-language-routes.js';

export const dogToysPath = '/catalogo/perros/juguetes';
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
const dogToys = new Set([
  'yagu-7514503-activity', 'yagu-duvo-cotton-bone-xs', 'dog-duvo-huggi-rabbit',
  'cmd-market-060', 'yagu-7571300-toy', 'yagu-7571307-studio', 'yagu-7571313-studio',
  'yagu-7571304-toy', 'yagu-7571301-toy', 'yagu-7571305-toy', 'yagu-7571319-toy',
  'cmd-market-005', 'cmd-market-006', 'cmd-market-007', 'cmd-market-011', 'cmd-market-042',
  'cmd-market-043', 'cmd-market-044', 'cmd-market-045', 'cmd-market-046'
]);
const assortment = { [catToysPath]: catToys, [catWindowShelvesPath]: windowShelves, [dogToysPath]: dogToys };
const copy = {
  es: {
    products: 'Productos',
    toyTiming: 'Plazos habituales tras el pago: 24-48 horas en València y Xirivella y 2-4 días laborables en la península',
    [dogToysPath]: {
      heading: 'Juguetes para perros', title: 'Comprar juguetes para perros online en España',
      description: 'Compra pelotas, juguetes de cuerda, peluches y juguetes dispensadores de premios para perros. Compara precios y pide con envío en España.',
      intro: 'Elige una pelota para lanzar, un juguete de cuerda para tirar o un peluche. Comprueba las medidas en la ficha para escoger un tamaño adecuado para tu perro.',
    },
    [catToysPath]: {
      heading: 'Juguetes para gatos', title: 'Comprar juguetes para gatos online en España',
      description: 'Compra cañas, ratones, pelotas, túneles y juegos interactivos para gatos. Compara los precios y pide con envío en España.',
      intro: 'Elige una caña para jugar juntos o explora ratones, pelotas y túneles para que tu gato juegue a su ritmo',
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
    toyTiming: 'Обычные сроки после оплаты: 24-48 часов в Валенсии и Ширивелье, 2-4 рабочих дня по материковой Испании',
    [dogToysPath]: {
      heading: 'Игрушки для собак', title: 'Купить игрушки для собак с доставкой по Испании',
      description: 'Мячи, канатные и мягкие игрушки для собак, а также игрушки для выдачи лакомств. Сравните цены и закажите с доставкой по Испании.',
      intro: 'Выберите мяч для апортировки, канат для перетягивания или мягкую игрушку. Сверьте размеры на карточке товара, чтобы подобрать игрушку для своей собаки.',
    },
    [catToysPath]: {
      heading: 'Игрушки для кошек', title: 'Купить игрушки для кошек с доставкой по Испании',
      description: 'Удочки, мышки, мячики, игровые тоннели и интерактивные игрушки для кошек. Сравните цены и закажите с доставкой по Испании.',
      intro: 'Выберите удочку для совместной игры, мышку, мячик или тоннель для самостоятельных игр',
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
    toyTiming: 'Звичайні строки після оплати: 24-48 годин у Валенсії та Ширивельї, 2-4 робочі дні в материковій Іспанії',
    [dogToysPath]: {
      heading: 'Іграшки для собак', title: 'Купити іграшки для собак із доставкою по Іспанії',
      description: 'М’ячі, канатні й м’які іграшки для собак, а також іграшки для видавання ласощів. Порівняйте ціни й замовте з доставкою по Іспанії.',
      intro: 'Оберіть м’яч для апортування, канат для перетягування або м’яку іграшку. Перевірте розміри на сторінці товару, щоб дібрати іграшку для свого собаки.',
    },
    [catToysPath]: {
      heading: 'Іграшки для котів', title: 'Купити іграшки для котів із доставкою по Іспанії',
      description: 'Вудочки, мишки, м’ячики, ігрові тунелі та інтерактивні іграшки для котів. Порівняйте ціни й замовте з доставкою по Іспанії.',
      intro: 'Оберіть вудочку для спільної гри, мишку, м’ячик або тунель для самостійних ігор',
    },
    [catWindowShelvesPath]: {
      heading: 'Віконні полиці для котів', title: 'Купити віконну полицю для кота з доставкою по Іспанії',
      description: 'Порівняйте віконні полиці Cat’s Atelier завширшки 60 і 75 см. Оберіть модель для свого вікна й дізнайтеся ціну та умови доставки.',
      intro: 'Порівняйте прямі та вигнуті полиці Cat’s Atelier. Перед вибором перевірте ширину й форму рами вашого вікна.',
      timing: 'Cat’s Atelier виготовляє ці полиці під замовлення. Орієнтовний строк - 4-6 робочих днів після підтвердження.'
    }
  }
};

export function accessoryPage(path, language) {
  if (path !== catFountainsPath && !Object.hasOwn(assortment, path)) return null;
  const { toyTiming, [path]: accessoryText } = copy[language];
  const text = path === catFountainsPath ? catFountainCopy[language] : accessoryText;
  const timing = path === catFountainsPath ? null : text.timing ?? toyTiming;
  return { path, text, timing, title: `${text.title} | CatManDog`, description: text.description };
}

function accessoryRows(path, rows) {
  const available = new Map();
  const ids = assortment[path];
  for (const row of rows) {
    if (row.deliveryAvailable && ids.has(row.product_id) && !available.has(row.product_id))
      available.set(row.product_id, row);
  }
  return [...ids].flatMap(id => available.has(id) ? [available.get(id)] : []);
}

export function accessoryFooterLinks(language) {
  return [...Object.keys(assortment), catFountainsPath].map(path =>
    `<a data-no-translate href="${storefrontHref(path, language)}">${accessoryPage(path, language).text.heading}</a>`).join('');
}

export function renderAccessoryPage(page, language, rows, renderCard) {
  const { path, text, timing } = page;
  const shared = foodDeliveryCopy(language);
  const links = path => storefrontHref(path, language);
  const groups = path === catFountainsPath
    ? catFountainSections(rows, text)
    : [{ id: 'products', heading: copy[language].products, rows: accessoryRows(path, rows) }];
  const sections = groups.filter(group => group.rows.length).map(group => `<section class="cat-food-shelf" aria-labelledby="accessory-${group.id}-title">
    <div class="cat-food-shelf-heading" data-no-translate><h2${group.id === 'products' ? ' class="visually-hidden"' : ''} id="accessory-${group.id}-title">${group.heading}</h2></div>
    ${group.note ? `<p class="cat-food-shipping" data-no-translate>${group.note}</p>` : ''}
    <div class="product-grid">${group.rows.map(row => renderCard(row, group.status)).join('')}</div>
  </section>`).join('');
  return `<div class="page cat-food-storefront">
    <div class="breadcrumbs" data-no-translate><a href="${links('/')}">${shared.home}</a><span>/</span><a href="${links('/catalogo')}">${shared.catalog}</a><span>/</span><span aria-current="page">${text.heading}</span></div>
    <header class="cat-food-intro" data-no-translate>
      <h1 class="page-title">${text.heading}</h1>
      <p class="lead">${text.intro}</p>
      ${timing ? `<p class="cat-food-shipping">${timing}</p>` : ''}
      <p class="cat-food-shipping">${shared.shipping}</p>
      <a class="text-link" href="${links('/#/info/delivery')}">${shared.details}</a>
    </header>
    ${sections || `<p data-no-translate>${shared.empty}</p>`}
  </div>`;
}
