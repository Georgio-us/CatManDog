// Reviewed secondary views keyed by offer ID, never by product family.
// Add a {src, alt:{es, en, ru, uk}} here once a new SKU image is approved.
const directory = '/media/gift-box-2026-11-28/';
const giftPhoto = name => ({src:directory + name + '-light-v4.webp'});
const studio = (id, es, en, ru, uk) => [id, [{
  src: '/media/sku-gallery-v1/' + id + '.webp', alt: {es, en, ru, uk}
}]];
const tofu = id => studio(id, 'Detalle de los gránulos de tofu Uniko', 'Uniko tofu litter pellets up close',
  'Гранулы наполнителя Uniko из тофу крупным планом', 'Гранули наповнювача Uniko з тофу зблизька');
const photos = new Map([
  tofu('cat-litter-uniko-tofu-6l-pack'),
  tofu('cat-litter-uniko-tofu-18l-pack'),
  studio('heybopet-hb-pwfs-s30s-white', 'Gato bebiendo de la fuente blanca HeyboPet de 3 l',
    'Cat drinking from the white 3 L HeyboPet fountain', 'Кот пьёт из белой поилки HeyboPet на 3 л',
    'Кіт п’є з білої поїлки HeyboPet на 3 л'),
  studio('heybopet-pwf-filters-3-box', 'Ilustración de las capas del filtro HeyboPet',
    'Illustration of the HeyboPet filter layers', 'Схема слоёв фильтра HeyboPet', 'Схема шарів фільтра HeyboPet'),
  studio('leonardo-wet-fish-shrimp-85g', 'Gato comiendo Leonardo Pescado y Camarones, 85 g',
    'Cat eating Leonardo Fish and Shrimps, 85 g', 'Кот ест корм Leonardo с рыбой и креветками, 85 г',
    'Кіт їсть корм Leonardo з рибою та креветками, 85 г'),
  studio('cmd-source-sku-b9eb52eae7a1fdfa', 'Beagle junto a una bolsa de ACANA Adult Dog de 2 kg',
    'Beagle beside a 2 kg bag of ACANA Adult Dog', 'Бигль рядом с упаковкой ACANA Adult Dog, 2 кг',
    'Бігль поруч із пакованням ACANA Adult Dog, 2 кг'),
  studio('yagu-1127893', 'Gato en un transportín Yagu Sorolla llevado en el pecho',
    'Cat in a Yagu Sorolla carrier worn on the chest', 'Кот в переноске Yagu Sorolla на груди у человека',
    'Кіт у переносці Yagu Sorolla на грудях у людини'),
  ['cmd-gift-box-churu-12', [giftPhoto('churu-house-side-spill')]],
  ['cmd-gift-box-mix', [
    giftPhoto('mixed-house-and-contents'), giftPhoto('mixed-contents-only'), giftPhoto('mixed-house-side-spill')
  ]]
]);

export function skuPhotos(id) {
  return photos.get(id) || [];
}
