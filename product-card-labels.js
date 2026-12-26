import { translateFor } from './locale.js?v=rc-energy-4300-20261210';

// Headings are already localised. Translate the action and SKU independently
// so a colour or flavour attached to the title still matches its dictionary key.
export function productCardLabel(action, heading, option, language) {
  const title = [heading, translateFor(option || '', language)].filter(Boolean).join(' ');
  return translateFor(action, language) + ': ' + title;
}

export function productImageAlt(image, language) {
  const alt = image?.alt;
  const source = typeof alt === 'string' ? alt : alt?.[language] || alt?.ru || '';
  return translateFor(source.replace(/\s*-\s*студийное изображение(?: рецептуры)?$/iu, ''), language);
}
