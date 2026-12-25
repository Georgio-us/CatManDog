import { canBuy, confirmedPrice, snapshots } from './variants.js?v=delivery-status-3';

// Manual order for the unfiltered cat shelf on the homepage.
export const homeCatOrder = new Map([
  ['tc-4e50c58957', null],
  ['yagu-7515988', null],
  ['rc-sterilised', null],
  ['cat-litter-yommy-tofu-lavanda-6l', 'cat-litter-yommy-tofu-verde-6l-pack'],
  ['royalcanin-93e8aeca', null],
  ['heybopet-hb-pwfs-s30s', 'heybopet-hb-pwfs-s30s-white'],
  ['acana-first-feast', null],
  ['yagu-7517019', null],
  ['orijen-original', null],
  ['heybopet-pwf-filters-3', null],
  ['leonardo-wet-pure-chicken', null],
  ['yagu-donut-neutral', 'yagu-1127352'],
  ['yagu-2170001', null],
  ['rc-kitten-regular', null],
  ['yagu-7515817', null],
  ['tc-0707caf730', null],
  ['leonardo-light', null],
  ['yagu-9235038', null],
  ['yagu-7514697-studio', null],
  ['yagu-7514629', null],
  ['rc-wet', null],
  ['yagu-donut-pana', 'yagu-1128036'],
  ['cats-atelier-sh-w-f60-g', null],
  ['yagu-7515812', 'yagu-7515812-catalog-pack']
]);

export const homeDogOrder = new Map([
  ['cmd-source-f025a9dbc9d479c7', 'cmd-source-sku-056ca5c0a341fff1'],
  ['yagu-7570678-studio', null],
  ['yagu-7515987-studio', null],
  ['yagu-gulliver-pana-green', 'yagu-1128082'],

  ['dog-orijen-original', 'dog-orijen-original-6-'],
  ['yagu-7516214-studio', null],
  ['yagu-duvo-cotton-bone-xs', 'yagu-7516254-studio'],
  ['yagu-7510074-studio', null],

  ['cmd-source-11acbc9ed4d69f1c', 'cmd-source-sku-f5abb44131a44a05'],
  ['churu-dog-chicken', 'churu-dog-chicken-reference-pack'],
  ['yagu-7571307-studio', null],
  ['dog-mp-sensibowl-slomo', null],

  ['royal-canin-chihuahua-adult', 'royal-canin-chihuahua-adult-3kg'],
  ['yagu-7570675-studio', null],
  ['dog-yagu-harness-blue', null],
  ['dog-yagu-donut-turquoise', null],

  ['dog-orijen-six-fish', 'dog-orijen-six-fish-6-'],
  ['churu-dog-salmon-bites', null],
  ['yagu-7571313-studio', null],
  ['yagu-1126845-studio', null],

  ['cmd-source-39c2d5db76be47f7', 'cmd-source-sku-e8da119abc72f104'],
  ['yagu-7570677-studio', null],
  ['dog-duvo-huggi-rabbit', null],
  ['yagu-1126841-studio', null]
]);

export function homeFeaturedVariant(product, order) {
  const id = order.get(product.id);
  return id ? snapshots(product).find(sku => sku.id === id && canBuy(sku)) : undefined;
}

function shelfSections(pet, products, order) {
  const byId = new Map(products.map(product => [product.id, product]));
  const featured = [];
  for (const [id, variantId] of order) {
    const product = byId.get(id);
    if (!product || !(variantId ? homeFeaturedVariant(product, order) : snapshots(product).some(canBuy))) continue;
    featured.push(product);
    byId.delete(id);
  }
  const available = [];
  const unavailable = [];
  for (const product of byId.values()) {
    const shelf = snapshots(product).some(canBuy) ? available : unavailable;
    shelf.push(product);
  }
  return { featured, available: interleaveHomeGroups(pet, available), unavailable };
}

export function prioritizeHomeShelf(pet, products, order) {
  const { featured, available, unavailable } = shelfSections(pet, products, order);
  return [...featured, ...available, ...unavailable];
}

function alternateCatalogRows(cats, dogs) {
  const rows = [];
  for (let offset = 0; offset < Math.max(cats.length, dogs.length); offset += 3) {
    rows.push(...cats.slice(offset, offset + 3), ...dogs.slice(offset, offset + 3));
  }
  return rows;
}

export function prioritizePetCatalog(products, pet) {
  if (pet === 'cat') return prioritizeHomeShelf(pet, products, homeCatOrder);
  if (pet === 'dog') return prioritizeHomeShelf(pet, products, homeDogOrder);

  const cats = [];
  const dogs = [];
  const other = [];
  for (const product of products) {
    if (product.pet === 'dog' || (product.pet === 'both' && homeDogOrder.has(product.id) && !homeCatOrder.has(product.id))) {
      dogs.push(product);
    } else if (matchesPet(product, 'cat')) {
      cats.push(product);
    } else {
      other.push(product);
    }
  }
  const catShelf = shelfSections('cat', cats, homeCatOrder);
  const dogShelf = shelfSections('dog', dogs, homeDogOrder);
  return [
    ...alternateCatalogRows(catShelf.featured, dogShelf.featured),
    ...alternateCatalogRows(catShelf.available, dogShelf.available),
    ...other.filter(product => snapshots(product).some(canBuy)),
    ...alternateCatalogRows(catShelf.unavailable, dogShelf.unavailable),
    ...other.filter(product => !snapshots(product).some(canBuy))
  ];
}

const categoryHighlights = {
  'Корм': [
    'rc-sterilised', 'dog-ownat-wetline-chicken', 'leonardo-wet-pure-chicken',
    'cmd-source-f025a9dbc9d479c7', 'acana-first-feast', 'dog-orijen-original',
    'royalcanin-93e8aeca', 'dog-nutriplus-wet-lamb', 'orijen-original',
    'cmd-source-11acbc9ed4d69f1c', 'leonardo-light', 'royal-canin-chihuahua-adult'
  ],
  'Лакомства': [
    'tc-4e50c58957', 'yagu-7570678-studio', 'churu-dog-chicken',
    'tc-0707caf730', 'yagu-7516214-studio', 'tc-768abf17c2',
    'yagu-7570675-studio', 'churu-dog-salmon-bites'
  ],
  'Наполнитель': [
    'cat-litter-yommy-tofu-lavanda-6l', 'yagu-7514697-studio',
    'yagu-9235142', 'yagu-2170001', 'yagu-2170004'
  ],
  'Миски и поилки': [
    'dog-mp-sensibowl-slomo', 'heybopet-hb-pwfs-s30s', 'heybopet-pwf-filters-3',
    'yagu-9235038', 'yagu-7845778'
  ],
  'Окна и балконы': [
    'yagu-duvo-balcony-net', 'cats-atelier-sh-w-f60-g',
    'cats-atelier-sh-w-a60-g', 'cats-atelier-sh-m-a60-g'
  ],
  'Уход': [
    'yagu-7510074-studio', 'yagu-M0295-studio', 'tc-7934eaf44b'
  ]
};

const categoryForGroup = {
  'dry-food': 'Корм', 'wet-food': 'Корм', treats: 'Лакомства',
  litter: 'Наполнитель', trays: 'Наполнитель',
  bowls: 'Миски и поилки', drinkers: 'Миски и поилки',
  windows: 'Окна и балконы', care: 'Уход'
};

export function prioritizeCatalogCategory(products, category, group) {
  const highlights = categoryHighlights[category || categoryForGroup[group]];
  if (!highlights) return products;
  const byId = new Map(products.map(product => [product.id, product]));
  const featured = [];
  for (const id of highlights) {
    const product = byId.get(id);
    if (!product || !snapshots(product).some(canBuy)) continue;
    featured.push(product);
    byId.delete(id);
  }
  return [...featured, ...byId.values()];
}

const definitions = [
  ['dry-food', 'Сухой корм'],
  ['wet-food', 'Влажный корм'],
  ['treats', 'Лакомства'],
  ['litter', 'Наполнители'],
  ['trays', 'Лотки'],
  ['toys', 'Игрушки и аксессуары'],
  ['bowls', 'Миски'],
  ['drinkers', 'Поилки'],
  ['feeders', 'Автокормушки'],
  ['food-prep', 'Приготовление корма'],
  ['carriers', 'Переноски'],
  ['windows', 'Окна и балконы'],
  ['care', 'Уход'],
  ['gifts', 'Подарочные наборы']
];

export const homeGroups = definitions.map(([id, label]) => ({ id, label }));
const groupLabels = new Map(definitions);
const catOnly = new Set(['litter', 'trays', 'windows']);

export const matchesPet = (product, pet) => product.pet === pet || product.pet === 'both';

export function homeGroupForProduct(product) {
  const name = product.name || '';
  switch (product.category) {
    case 'Корм': return product.foodType === 'dry' ? 'dry-food' : product.foodType === 'wet' ? 'wet-food' : 'other-food';
    case 'Лакомства': return 'treats';
    case 'Наполнитель': return /лопатк|лоток|совок/i.test(name) ? 'trays' : 'litter';
    case 'Лотки': return 'trays';
    case 'Лотки и гигиена': return 'trays';
    case 'Игрушки и аксессуары': return 'toys';
    case 'Миски и поилки':
      if (/автокормуш|кормушк|\bfeeder\b/i.test(name)) return 'feeders';
      if (/приготовлени[яе] корма/i.test(name)) return 'food-prep';
      if (/миска|тарелк|\bbowl\b|comedero|sensibowl/i.test(name)) return 'bowls';
      return 'drinkers';
    case 'Переноски': return 'carriers';
    case 'Окна и балконы': return 'windows';
    case 'Уход': return 'care';
    case 'Подарочные наборы': return 'gifts';
    default: return `category:${product.category}`;
  }
}

export function interleaveHomeGroups(pet, products) {
  const groups = homeGroupsForPet(pet, products).map(group =>
    products.filter(product => homeGroupForProduct(product) === group.id)
  );
  const ordered = [];
  for (let i = 0; groups.some(group => group[i]); i++) {
    for (const group of groups) {
      if (group[i]) ordered.push(group[i]);
    }
  }
  return ordered;
}

export function homeGroupsForPet(pet, products) {
  const available = new Set(products.filter(product => matchesPet(product, pet)).map(homeGroupForProduct));
  const known = homeGroups.filter(group => available.has(group.id) && (pet === 'cat' || !catOnly.has(group.id)));
  const extra = [...available].filter(id => !groupLabels.has(id)).map(id => ({
    id,
    label: id === 'other-food' ? 'Другой корм' : id.slice('category:'.length)
  }));
  return [...known, ...extra];
}

const textOf = product => `${product.name || ''} ${product.tag || ''} ${product.description || ''}`;
const featureDefinitions = {
  'dry-food': [
    ['sterilized', 'Для стерилизованных', product => /sterili|стерилиз/i.test(textOf(product))],
    ['kitten', 'Для котят', product => /kitten|котят|котён|котен|щенк|puppy/i.test(textOf(product))],
    ['grain-free', 'Без зерна', product => product.segment === 'grain-free' || /grain.free|беззернов/i.test(textOf(product))]
  ],
  'wet-food': [
    ['sterilized', 'Для стерилизованных', product => /sterili|стерилиз/i.test(textOf(product))],
    ['kitten', 'Для котят', product => /kitten|котят|котён|котен|щенк|puppy/i.test(textOf(product))],
    ['veterinary', 'Ветеринарный рацион', product => product.segment === 'veterinary' || /veterinary|ветеринарн/i.test(textOf(product))]
  ],
  litter: [
    ['clumping', 'Комкующийся', product => /комкующ/i.test(textOf(product))],
    ['plant', 'Растительный', product => /растительн/i.test(textOf(product))],
    ['absorbent', 'Впитывающий', product => /впитывающ/i.test(textOf(product))]
  ],
  trays: [
    ['automatic', 'Автоматические', product => /автоматич|smart.*litter/i.test(textOf(product))],
    ['closed', 'Закрытые', product => /закрыт/i.test(textOf(product))],
    ['scoop', 'Лопатки', product => /лопатк|scoop/i.test(textOf(product))]
  ],
  drinkers: [
    ['fountain', 'Фонтаны', product => /фонтан|fountain/i.test(textOf(product))],
    ['filters', 'Сменные фильтры', product => /фильтр|filter/i.test(product.name || '')]
  ],
  feeders: [
    ['camera', 'С камерой', product => /с камерой/i.test(product.name || '')],
    ['no-camera', 'Без камеры', product => /без камеры/i.test(product.name || '')]
  ]
};

export function homeFeatureOptions(groupId, products) {
  return (featureDefinitions[groupId] || [])
    .filter(([, , matches]) => products.some(matches))
    .map(([id, label]) => ({ id, label }));
}

export function matchesHomeFeature(product, groupId, featureId) {
  if (!featureId) return true;
  const feature = (featureDefinitions[groupId] || []).find(([id]) => id === featureId);
  return !!feature && feature[2](product);
}

export function homePriceOptions(products) {
  const amounts = products.map(product => Math.min(...snapshots(product).filter(canBuy).map(variant => confirmedPrice(variant) ?? Infinity)));
  return [3, 5, 10, 20, 30, 50, 100, 200].filter(limit => amounts.some(amount => amount <= limit) && amounts.some(amount => amount > limit && Number.isFinite(amount)));
}

export function withinBudget(variant, limit) {
  return canBuy(variant) && (confirmedPrice(variant) ?? Infinity) <= limit;
}

export function homePriceVariant(product, limit) {
  return snapshots(product).filter(sku => withinBudget(sku, limit))
    .sort((a,b) => confirmedPrice(a) - confirmedPrice(b))[0];
}

export function matchesHomePrice(product, maxPrice) {
  return !maxPrice || snapshots(product).some(variant => withinBudget(variant, maxPrice));
}

// Keep existing card nodes, loaded images and focus when expanding the home shelf.
export function appendHomeBatch(section, products, renderCard, countLabel) {
  const grid = section.querySelector('#selection-grid');
  const offset = grid.childElementCount;
  const batch = products.slice(offset, offset + 8);
  const shown = offset + batch.length;
  const previous = grid.lastElementChild;
  const more = section.querySelector('.home-catalog-more');
  if (batch.length) grid.insertAdjacentHTML('beforeend', batch.map(renderCard).join(''));
  section.querySelector('.home-catalog-count').textContent = countLabel(shown, products.length);
  if (more?.contains(section.ownerDocument.activeElement)) {
    previous?.nextElementSibling?.querySelector('a[href]')?.focus({ preventScroll: true });
  }
  if (shown >= products.length) more?.remove();
  return shown;
}
