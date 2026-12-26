import { catFountainsPath, catFountainCopy, catFountainSections, isFountainFamily } from './cat-fountain-storefront.js';
import { catsAtelierProducts } from './cats-atelier-products.js';
import { foodDeliveryCopy } from './cat-food-storefront.js';
import { storefrontHref } from './storefront-language-routes.js';

export const dogToysPath = '/catalogo/perros/juguetes';
export const catToysPath = '/catalogo/gatos/juguetes';
export const catGroomingPath = '/catalogo/gatos/cuidado-pelo-y-unas';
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
const catGrooming = new Set(['yagu-M0295-studio', 'yagu-7510082-studio']);
const assortment = {
  [catToysPath]: catToys, [catWindowShelvesPath]: windowShelves, [dogToysPath]: dogToys,
  [catGroomingPath]: catGrooming
};
const copy = {
  en: {
    products: "Products",
    standardTiming: "Valencia · In stock? Order before 17:00 for delivery today or from 17:00 for delivery tomorrow. Allow 2-3 working days if we need to restock. Mainland Spain · 2-5 working days",
    [catGroomingPath]: {
      heading: "Cat grooming and claw care",
      title: "Buy products for cats' hair and nails in Spain",
      description: "Buy gentle shampoo for cats Menforsan and Duvo+ Beauty nail scissors. Check sizes, prices and delivery conditions in Spain.",
      intro: "Choose a gentle shampoo or claw clippers for your cat. Check sizes on the product page."
    },
    [dogToysPath]: {
      heading: "Dog toys", title: "Buy toys for dogs online in Spain",
      description: "Buy balls, rope toys, plush toys and treat dispensers for dogs. Compare prices and order with shipping in Spain.",
      intro: "Choose a ball for fetch, a rope for tug or a soft toy. Check the measurements on the product page to find the right size for your dog.",
    },
    [catToysPath]: {
      heading: "Toys for cats", title: "Buy toys for cats online in Spain",
      description: "Buy teaser wands, toy mice, balls, tunnels and interactive games for cats. Compare prices and order with shipping in Spain.",
      intro: "Choose a wand for interactive play or browse toy mice, balls and tunnels for independent play.",
    },
    [catWindowShelvesPath]: {
      heading: "Window shelves for cats", title: "Buy window shelves for cats in Spain",
      description: "Compare the Cat’s Atelier 60 and 75 cm window shelves. Choose the model for your window and see the price and shipping.",
      intro: "Compare Cat’s Atelier straight and curved models. Before choosing, check the width and shape of your window frame.",
      timing: "Cat’s Atelier manufactures these shelves on request. We will confirm the delivery time for your order."
    }
  },
  es: {
    products: 'Productos',
    standardTiming: 'València · en stock, entrega hoy si pides antes de las 17:00 o mañana a partir de las 17:00. Con reposición, 2-3 días laborables · Península · 2-5 días laborables',
    [catGroomingPath]: {
      heading: 'Cuidado del pelo y las uñas de gatos',
      title: 'Comprar productos para el pelo y las uñas de gatos en España',
      description: 'Compra champú suave para gatos Menforsan y tijeras para uñas Duvo+ Beauty. Consulta tamaños, precios y condiciones de entrega en España.',
      intro: 'Elige un champú suave para el baño o unas tijeras para recortar las uñas. Consulta el formato y el tamaño en la ficha de cada producto.'
    },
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
      timing: 'Cat’s Atelier fabrica estas repisas por encargo. Confirmaremos el plazo individualmente.'
    }
  },
  ru: {
    products: 'Товары',
    standardTiming: 'Валенсия · со склада до 17:00 доставим сегодня, с 17:00 завтра. При обычной закупке 2-3 рабочих дня · Материк · 2-5 рабочих дней',
    [catGroomingPath]: {
      heading: 'Уход за шерстью и когтями кошек',
      title: 'Купить средства для ухода за шерстью и когтями кошек в Испании',
      description: 'Мягкий шампунь Menforsan и ножницы для когтей Duvo+ Beauty. Посмотрите размеры, цены и условия доставки по Испании.',
      intro: 'Выберите мягкий шампунь для купания или ножницы для когтей. Объём и размеры указаны в карточках товаров.'
    },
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
      timing: 'Cat’s Atelier изготавливает полки под заказ. Срок согласуем отдельно.'
    }
  },
  uk: {
    products: 'Товари',
    standardTiming: 'Валенсія · зі складу до 17:00 доставимо сьогодні, з 17:00 завтра. За звичайної закупівлі 2-3 робочі дні · Материк · 2-5 робочих днів',
    [catGroomingPath]: {
      heading: 'Догляд за шерстю та кігтями котів',
      title: 'Купити засоби для догляду за шерстю та кігтями котів в Іспанії',
      description: 'М’який шампунь Menforsan і ножиці для кігтів Duvo+ Beauty. Перегляньте розміри, ціни й умови доставки по Іспанії.',
      intro: 'Оберіть м’який шампунь для купання або ножиці для кігтів. Об’єм і розміри вказано на сторінках товарів.'
    },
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
      timing: 'Cat’s Atelier виготовляє полиці під замовлення. Строк узгодимо окремо.'
    }
  }
};

export function accessoryPathForProduct(id) {
  if (isFountainFamily(id)) return catFountainsPath;
  return Object.keys(assortment).find(path => assortment[path].has(id));
}

export function accessoryPage(path, language) {
  if (path !== catFountainsPath && !Object.hasOwn(assortment, path)) return null;
  const { standardTiming, [path]: accessoryText } = copy[language];
  const text = path === catFountainsPath ? catFountainCopy[language] : accessoryText;
  const timing = path === catFountainsPath ? null : text.timing ?? standardTiming;
  return { path, text, timing, title: `${text.title} | CatManDog`, description: text.description };
}

function accessoryRows(path, rows) {
  const available = new Map();
  const ids = assortment[path];
  for (const row of rows) {
    if (row.deliveryAvailable && ids.has(row.product_id) && (!available.has(row.product_id) || (row.offerPercent && !available.get(row.product_id).offerPercent)))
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
