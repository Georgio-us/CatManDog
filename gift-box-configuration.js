import {dogSets,dogChoices,dogContents} from './dog-gifts.js';
// The assembled sets are CatManDog SKUs. Customer choices are order data,
// not separate retail SKUs or manufacturer GTINs.
const flavors = ['tuna', 'chicken', 'cheese', 'scallop'];
const wet = ['royal', 'kittenJelly', 'kittenGravy', 'persianPate',
  'leonardo-wet-pure-chicken', 'leonardo-wet-kitten', 'leonardo-wet-rabbit',
  'leonardo-wet-buffalo', 'leonardo-wet-duck-cheese', 'leonardo-wet-fish-shrimp',
  'leonardo-wet-lamb-cranberry', 'leonardo-wet-meat-menu', 'leonardo-wet-pheasant',
  'leonardo-wet-poultry-egg', 'leonardo-wet-pure-beef', 'leonardo-wet-pure-turkey',
  'leonardo-wet-senior-chicken', 'leonardo-wet-senior-beef',
  'leonardo-wet-trout-catnip', 'leonardo-wet-beef-vegetables',
  'leonardo-wet-venison-blueberries'];
export const churuGiftToy = 'mice';
export const giftBoxToyIds = [churuGiftToy, 'fish', 'mouse'];
const churuToyLabels = { mice: '1 ratón Duvo+ (serie de dos ratones)', fish: '1 pez Duvo+', mouse: '1 ratón con cola Duvo+' };
const invalid = () => { throw new Error('Проверьте наполнение подарочного домика'); };

export function giftBoxSelection(productId, configuration) {
  if (Object.hasOwn(dogSets,productId)) {
    if (!configuration || Object.keys(configuration).length !== 3 ||
        Object.entries(dogChoices).some(([field,ids])=>!ids.includes(configuration[field]))) invalid();
    const {snack,meal,toy}=configuration;
    const options={snack,meal,toy};
    return {options,label:dogContents(options,'es').join(' · ')};
  }
  if (!['cmd-gift-box-mix', 'cmd-gift-box-churu-12'].includes(productId)) return null;
  if (!configuration || typeof configuration !== 'object' || Array.isArray(configuration)) invalid();
  if (productId === 'cmd-gift-box-mix') {
    const { churu, wetOne, wetTwo, toy } = configuration;
    if (!flavors.includes(churu) || !wet.includes(wetOne) || !wet.includes(wetTwo) || !giftBoxToyIds.includes(toy) ||
        Object.keys(configuration).some(key => !['churu', 'wetOne', 'wetTwo', 'toy'].includes(key))) invalid();
    const options = { churu, wetOne, wetTwo, toy };
    return { options, label: `Churu ${churu}; sobres ${wetOne}, ${wetTwo}; juguete ${toy}` };
  }
  const { toy = churuGiftToy } = configuration;
  if (!giftBoxToyIds.includes(toy) || Object.keys(configuration).some(key => key !== 'toy' && !flavors.includes(key))) invalid();
  const options = Object.fromEntries(flavors.map(key => [key, configuration[key]]));
  if (Object.values(options).some(value => !Number.isInteger(value) || value < 0 || value > 12) ||
      Object.values(options).reduce((sum, value) => sum + value, 0) !== 12) invalid();
  const flavorLabel = flavors.filter(key => options[key]).map(key => `${key} ${options[key]}`).join('; ');
  return { options: { ...options, toy }, label: `${flavorLabel}; juguete: ${churuToyLabels[toy]}` };
}

export function sameCartConfiguration(productId, first, second) {
  if (productId === 'cmd-gift-box-churu-12') {
    try {
      return JSON.stringify(giftBoxSelection(productId, first).options) ===
        JSON.stringify(giftBoxSelection(productId, second).options);
    } catch {
      return false;
    }
  }
  return JSON.stringify(first ?? null) === JSON.stringify(second ?? null);
}
