import { catalogEditorialContent } from '../catalog-editorial-content.js';
import { atelierDescription } from '../atelier-description.js';
import { translateFor } from '../locale.js';
import { shellTranslations } from '../shell-translations.js';
import { storefrontHref, storefrontLanguages } from '../storefront-language-routes.js';

export const localizedText = (value, language) => translateFor(value, language, true);

export function localizedProductCopy(product, language) {
  const localized = product.localized?.[language];
  const editorial = catalogEditorialContent[product.id];
  const atelier = atelierDescription(product, language);
  return {
    name: localized?.name || localizedText(product.name, language),
    description: localized?.description || atelier?.summary ||
      (language === 'ru' ? editorial?.description : editorial?.ukDescription) ||
      localizedText(product.description, language),
    details: localized?.details || (language === 'ru' ? editorial?.details : editorial?.ukDetails) ||
      product.details?.map(detail => localizedText(detail, language))
  };
}

const homeShellSources = {
  'Perros y gatos en una casa luminosa': ['Собаки и кошки в светлом доме', 'Собаки й коти у світлому домі'],
  'Buscar producto o marca': ['Найти товар или бренд', 'Знайти товар або бренд'],
  'Ir al catálogo': ['В каталог', 'До каталогу'],
  'Selecciones para gatos y perros': ['Подборки для кошек и собак', 'Добірки для котів і собак'],
  'Revista sobre mascotas': ['Журнал о питомцах', 'Журнал про улюбленців'],
  'Leer la revista': ['Читать журнал', 'Читати журнал'],
  'Consejos para el hogar, el juego y los viajes con tu compañero': ['Советы о доме, играх и поездках с питомцем', 'Поради про дім, ігри й подорожі з улюбленцем']
};

export function localizedShell(template, language, homeCopy) {
  if (language === 'es') return template;
  const shellEntries = Object.entries(shellTranslations).map(([ru, es]) => [es, localizedText(ru, language)]);
  shellEntries.push(...Object.entries(homeShellSources).map(([key, values]) => [key, values[language === 'ru' ? 0 : 1]]));
  if (homeCopy) shellEntries.push(['Una buena vida', homeCopy[0]], ['con mascotas', homeCopy[1]],
    ['Todo para una vida feliz con gatos, perros y sus personas', homeCopy[2]]);
  return shellEntries.sort(([a], [b]) => b.length - a.length).reduce((html, [from, to]) =>
    html.replaceAll(from, to), template)
    .replace('<html lang="es">', `<html lang="${language}">`)
    .replace('<span data-current-language>ES</span>',
      `<span data-current-language>${language === 'ru' ? 'RU' : 'УКР'}</span>`)
    .replace(/\b(href|action)="([^"]*)"/gu, (attribute, name, url) => {
      const legal = url.match(/^\/(legal|purchase-terms|privacy)-es\.html$/u);
      const translated = legal ? `/${legal[1]}${language === 'ru' ? '' : '-uk'}.html`
        : storefrontHref(url.startsWith('#/') ? '/' + url : url, language);
      return `${name}="${translated}"`;
    });
}

export function languageAlternates(pathname, origin) {
  return [...storefrontLanguages, 'x-default'].map(lang =>
    `<link rel="alternate" hreflang="${lang}" href="${origin}${storefrontHref(pathname, lang === 'x-default' ? 'es' : lang)}">`).join('');
}
