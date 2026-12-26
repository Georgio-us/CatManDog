import { catsAtelierProducts } from './cats-atelier-products.js';
// Narrow selections inside the existing accessories filter. No separate indexable routes.
const atelier = type => new Set(catsAtelierProducts.filter(p => p.productType === type).map(p => p.id));
const market = (...numbers) => numbers.map(n => 'cmd-market-' + String(n).padStart(3, '0'));
const catalogCollections = [
  { group: 'windows', id: 'wall', ru: 'Настенные полки и ступеньки', en: "Wall shelves and steps",
  es: 'Estantes y escalones de pared', uk: 'Настінні полиці та сходинки',
    ids: atelier('wall') },
  { group: 'windows', id: 'cushions', ru: 'Матрасы и чехлы для полок', en: "Mattresses and covers for shelves",
  es: 'Colchones y fundas para estantes', uk: 'Матраци та чохли для полиць',
    ids: atelier('accessory') },
  { group: 'toys', id: 'walking', ru: 'Шлейки и поводки', en: "Apes and leashes",
  es: 'Arneses y correas', uk: 'Шлеї та повідці',
    ids: new Set(['dog-yagu-harness-blue', 'yagu-1126841-studio', 'yagu-1126845-studio']) },
  { group: 'toys', id: 'lick-mats', ru: 'Коврики для вылизывания', en: "Lamps for licking",
  es: 'Alfombrillas para lamer', uk: 'Килимки для вилизування',
    ids: new Set(['yagu-7515988', 'yagu-7515987-studio']) },
  { group: 'toys', id: 'beds', ru: 'Лежанки и подушки', en: "Beds and cushions",
  es: 'Camas y cojines', uk: 'Лежанки та подушки',
    ids: new Set([...market(13,20,21,27,47,57), 'cmd-market-hoppyd-bed', 'cmd-local-stripes', 'dog-yagu-donut-turquoise',
      'yagu-donut-neutral', 'yagu-misi-pana', 'yagu-donut-pana', 'yagu-beti-prints', 'yagu-cubo-pana-green',
      'yagu-gulliver-pana-green', 'yagu-roma-prints', 'yagu-nico-cieza', 'yagu-cosmo-pana-ancha-t2',
      'yagu-1127850-studio', 'yagu-1127836-studio', 'yagu-1127841-studio']) },
  { group: 'toys', id: 'scratchers', ru: 'Когтеточки', en: "Rascators",
  es: 'Rascadores', uk: 'Кігтеточки',
    ids: new Set([...market(1,22,32,33,63), 'yagu-7515812', 'yagu-7515817']) },
  { group: 'toys', id: 'cat-trees', ru: 'Домики и игровые комплексы', en: "Cat houses and trees",
  es: 'Casitas y árboles para gatos', uk: 'Будиночки та ігрові комплекси',
    ids: new Set(market(3,4,34,35,36,37,38,39,40,41,52,53,62,64,65)) }
];
export const catalogCollection = (group, feature) =>
  catalogCollections.find(item => item.group === group && item.id === feature);
export const collectionForProduct = (group, id) =>
  catalogCollections.find(item => item.group === group && item.ids.has(id));
