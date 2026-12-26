import { heyboConfirmationFamilies } from './heybopet-merchandising.js';

export const catFountainsPath = '/catalogo/gatos/fuentes-de-agua';

export const partnerCatFountains = new Set(['yagu-7845778', 'cmd-market-059']);

const fountains = [
  'heybopet-hb-pwfs-s30s',
  ...partnerCatFountains,
  'heybopet-faucet-fountain',
  'heybopet-induction-fountain',
  'heybopet-app-fountain'
];

const filters = ['heybopet-pwf-filters-3', 'yagu-7815320'];

export const isFountainFamily = id => fountains.includes(id) || filters.includes(id);

export const catFountainCopy = {
  en: {
    heading: "Cat water fountains", title: "Buy water fountains for cats online in Spain",
    description: "Compare cat water fountains and replacement filters. Check prices, availability and delivery options.",
    intro: "Compare cordless and plug-in models. See which fountains are in stock, available to order or subject to confirmation.",
    inStock: "Fountains in stock",
    byOrder: "Fountains available to order",
    requests: "Check availability before paying",
    filters: "Replacement filters",
    supplierTiming: "Delivery time to be confirmed",
    requestNote: "Send a request from the product page. We will confirm availability and delivery times before you pay.",
    filterNote: "The EBI 7815320 filter fits Mango and Cascade fountains. For HeyboPet PWF, check compatibility with your model before buying."
  },
  es: {
    heading: 'Fuentes de agua para gatos', title: 'Comprar fuentes de agua para gatos online en España',
    description: 'Compara fuentes de agua disponibles para gatos, modelos por encargo y filtros de recambio. Consulta el precio y las condiciones de entrega.',
    intro: 'Compara modelos inalámbricos y con cable. Revisa si la fuente está en stock, se compra por encargo o requiere confirmar la disponibilidad.',
    inStock: 'Fuentes en stock',
    byOrder: 'Fuentes disponibles por encargo',
    requests: 'Fuentes bajo consulta antes del pago',
    filters: 'Filtros de recambio',
    supplierTiming: 'Plazo de entrega por confirmar',
    requestNote: 'Solicita una confirmación desde la ficha. Te diremos si podemos conseguir el modelo y en qué plazo antes del pago.',
    filterNote: 'El filtro EBI 7815320 es para las fuentes Mango y Cascade. Para el pack HeyboPet PWF, comprueba la compatibilidad con tu modelo antes de comprar.'
  },
  ru: {
    heading: 'Поилки-фонтаны для кошек', title: 'Купить поилку-фонтан для кошки с доставкой по Испании',
    description: 'Сравните поилки-фонтаны для кошек в наличии и под заказ, подберите сменные фильтры. Цены и условия доставки по Испании.',
    intro: 'Сравните беспроводные модели и фонтаны с питанием от сети. У каждого варианта указан способ заказа.',
    inStock: 'Фонтаны в наличии',
    byOrder: 'Фонтаны, доступные под заказ',
    requests: 'Фонтаны с подтверждением до оплаты',
    filters: 'Сменные фильтры',
    supplierTiming: 'Срок доставки уточним',
    requestNote: 'Оставьте запрос из карточки. Мы проверим, можно ли привезти модель, и сообщим срок до оплаты.',
    filterNote: 'Фильтр EBI 7815320 подходит для фонтанов Mango и Cascade. Для комплекта HeyboPet PWF уточните совместимость с вашей моделью перед покупкой.'
  },
  uk: {
    heading: 'Фонтани-поїлки для котів', title: 'Купити фонтан-поїлку для кота з доставкою по Іспанії',
    description: 'Порівняйте фонтани-поїлки для котів у наявності й під замовлення та змінні фільтри. Дізнайтеся ціни й умови доставки.',
    intro: 'Порівняйте бездротові моделі та фонтани з живленням від мережі. Біля кожного варіанта вказано спосіб замовлення.',
    inStock: 'Фонтани в наявності',
    byOrder: 'Фонтани, доступні під замовлення',
    requests: 'Фонтани з підтвердженням до оплати',
    filters: 'Змінні фільтри',
    supplierTiming: 'Строк доставки уточнимо',
    requestNote: 'Залиште запит зі сторінки товару. Ми перевіримо, чи можемо привезти модель, і повідомимо строк до оплати.',
    filterNote: 'Фільтр EBI 7815320 підходить до фонтанів Mango і Cascade. Для комплекту HeyboPet PWF уточніть сумісність із вашою моделлю перед купівлею.'
  }
};

export function isCatFountainRequest(row) {
  return fountains.includes(row.product_id) && heyboConfirmationFamilies.has(row.product_id) &&
    row.saleStatus === 'preorder' && Number.isInteger(row.priceCents) && row.priceCents > 0;
}

export function catFountainSections(rows, text) {
  const fountainRows = fountains.flatMap(id => rows.filter(row => row.product_id === id));
  return [
    { id: 'stock', heading: text.inStock, status: 'stock',
      rows: fountainRows.filter(row => row.deliveryAvailable && row.pickupAvailable) },
    { id: 'order', heading: text.byOrder, status: 'supplier', note: text.supplierTiming,
      rows: fountainRows.filter(row => row.deliveryAvailable && !row.pickupAvailable) },
    { id: 'request', heading: text.requests, status: 'supplier', note: text.requestNote,
      rows: fountainRows.filter(isCatFountainRequest) },
    { id: 'filters', heading: text.filters, note: text.filterNote,
      rows: filters.flatMap(id => rows.filter(row => row.product_id === id && row.deliveryAvailable)) }
  ];
}
