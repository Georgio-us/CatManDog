import { englishHeadings } from '../locales/catalog-headings-en.js';
import { translateEnglish } from '../locales/english.js';

// Translate catalogue fields at the output boundary. Leave the stored order untouched.
export function englishItem(productId, name, label) {
  const variant = String(label ?? '').split(' · ').map(translateEnglish).join(' · ')
    .replace('1 ratón Duvo+ (serie de dos ratones)', '1 Duvo+ mouse')
    .replace('1 ratón con cola Duvo+', '1 Duvo+ mouse with tail')
    .replace('1 pez Duvo+', '1 Duvo+ fish')
    .replace('; sobres ', '; pouches ').replace('; juguete', '; toy');
  return {
    name: Object.hasOwn(englishHeadings, productId) ? englishHeadings[productId] : translateEnglish(name),
    variant
  };
}
