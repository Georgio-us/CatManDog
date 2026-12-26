import { englishHeadings } from './locales/catalog-headings-en.js';
import { ukrainianHeadings } from './locales/catalog-headings-uk.js';
import { spanishHeadings } from './locales/catalog-headings-es.js';
import { russianHeadings } from './locales/catalog-headings-ru.js';

// Display copy only. Never change the base name used by imports, orders or other locales.
export function catalogHeading(id, language, fallback) {
  const headings = language === 'en' ? englishHeadings : language === 'es' ? spanishHeadings : language === 'ru' ? russianHeadings : language === 'uk' ? ukrainianHeadings : null;
  return headings && Object.hasOwn(headings, id) ? headings[id] : fallback;
}
