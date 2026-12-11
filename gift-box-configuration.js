// The two assembled sets are CatManDog SKUs. Customer choices are order data,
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
const toys = [churuGiftToy, 'fish', 'mouse'];
const invalid = () => { throw new Error('Проверьте наполнение подарочного домика'); };

export function giftBoxSelection(productId, configuration) {
  if (!['cmd-gift-box-mix', 'cmd-gift-box-churu-12'].includes(productId)) return null;
  if (!configuration || typeof configuration !== 'object' || Array.isArray(configuration)) invalid();
  if (productId === 'cmd-gift-box-mix') {
    const { churu, wetOne, wetTwo, toy } = configuration;
    if (!flavors.includes(churu) || !wet.includes(wetOne) || !wet.includes(wetTwo) || !toys.includes(toy) ||
        Object.keys(configuration).some(key => !['churu', 'wetOne', 'wetTwo', 'toy'].includes(key))) invalid();
    const options = { churu, wetOne, wetTwo, toy };
    return { options, label: `Churu ${churu}; sobres ${wetOne}, ${wetTwo}; juguete ${toy}` };
  }
  if (Object.keys(configuration).some(key => !flavors.includes(key))) invalid();
  const options = Object.fromEntries(flavors.map(key => [key, configuration[key]]));
  if (Object.values(options).some(value => !Number.isInteger(value) || value < 0 || value > 12) ||
      Object.values(options).reduce((sum, value) => sum + value, 0) !== 12) invalid();
  const flavorLabel = flavors.filter(key => options[key]).map(key => `${key} ${options[key]}`).join('; ');
  // The mouse is fixed and recorded in the fulfilment label. Cart identity
  // remains the selected flavours, including for carts saved before this release.
  return { options, label: `${flavorLabel}; juguete: 1 ratón Duvo+ (${churuGiftToy})` };
}
