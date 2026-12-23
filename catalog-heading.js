import { russianHeadings } from './locales/catalog-headings-ru.js';

// Display copy only. Never change the base name used by imports, orders or other locales.
export function catalogHeading(id, language, fallback) {
  return language === 'ru' && Object.hasOwn(russianHeadings, id) ? russianHeadings[id] : fallback;
}
