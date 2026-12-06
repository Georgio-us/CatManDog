import { storefrontHref } from './storefront-language-routes.js';
import { articles as articlesRu } from './journal-content.js';
import { articlesEs } from './journal-content-es.js';
import { articlesUk } from './journal-content-uk.js';
import { journalCatalogLinks } from './journal-catalog-links.js';
import { withJournalPhotos } from './journal-photos.js';
import { newJournalArticles } from './journal-new-articles.js';
import { journalLanguages, journalPath } from './journal-routes.js';
import { productHref } from './seo-products.js';
import { renderSterilizationTools, sterilizationCopy } from './journal-sterilization-tools.js';

const escape = value => String(value).replace(/[&<>"']/gu, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const arrow = icon('M4 12h16m-6-6 6 6-6 6');
const copyIcon = icon('M8 8h13v13H8zM5 16H3V3h13v2');
const shell = {
  es: {
    title: 'Revista de mascotas', start: 'Inicio', journal: 'Revista',
    description: 'Consejos sobre alimentación, salud, cuidados y paseos para quienes viven con gatos y perros',
    all: 'Todos los artículos', themes: 'Temas de la revista', read: 'Leer artículo', contents: 'En este artículo',
    sources: 'Fuentes', share: 'Compartir artículo', copy: 'Copiar enlace', related: 'Sigue leyendo',
    languages: 'Idiomas del artículo', words: { one: 'palabra', other: 'palabras' }
  },
  ru: {
    title: 'Журнал о питомцах', start: 'Главная', journal: 'Журнал',
    description: 'Практические советы о питании, здоровье, уходе и прогулках с кошками и собаками',
    all: 'Все материалы', themes: 'Темы журнала', read: 'Читать статью', contents: 'В этой статье',
    sources: 'Источники', share: 'Поделиться статьёй', copy: 'Скопировать ссылку', related: 'Читайте дальше',
    languages: 'Языки статьи', words: { one: 'слово', few: 'слова', many: 'слов', other: 'слова' }
  },
  uk: {
    title: 'Журнал про улюбленців', start: 'Головна', journal: 'Журнал',
    description: 'Практичні поради про харчування, здоров’я, догляд і прогулянки з котами та собаками',
    all: 'Усі матеріали', themes: 'Теми журналу', read: 'Читати статтю', contents: 'У цій статті',
    sources: 'Джерела', share: 'Поділитися статтею', copy: 'Скопіювати посилання', related: 'Читайте також',
    languages: 'Мови статті', words: { one: 'слово', few: 'слова', many: 'слів', other: 'слова' }
  }
};

const original = { es: articlesEs, ru: articlesRu, uk: articlesUk };
const articles = Object.fromEntries(journalLanguages.map(language => [
  language,
  [...newJournalArticles(language), ...original[language].map(article => withJournalPhotos(article, language))]
]));

export const journalCopy = language => shell[language];
export const journalArticles = language => articles[language];

const paragraphs = text => (text ?? []).map(value => `<p>${escape(value)}</p>`).join('');
const languageNames = { es: 'Español', ru: 'Русский', uk: 'Українська' };
const languages = (language, id) => `<nav class="journal-language-links" aria-label="${shell[language].languages}">${journalLanguages.map(lang =>
  `<a class="text-link" href="${journalPath(lang, id)}" lang="${lang}" hreflang="${lang}" data-storefront-language="${lang}"${lang === language ? ' aria-current="page"' : ''}>${languageNames[lang]}</a>`).join('')}</nav>`;
const crumbs = (language, article = false) => `<div class="crumbs"><a href="${storefrontHref('/', language)}">${shell[language].start}</a><span aria-hidden="true"> / </span>${article ? `<a href="${journalPath(language)}">${shell[language].journal}</a>` : shell[language].journal}</div>`;
function imageMarkup(photo, sizes, eager = false) {
  const responsive = photo.srcset ? ` srcset="${escape(photo.srcset)}" sizes="${sizes}"` : '';
  const dimensions = photo.width && photo.height ? ` width="${photo.width}" height="${photo.height}"` : '';
  const loading = eager ? ' fetchpriority="high"' : ' loading="lazy"';
  return `<img src="${escape(photo.src)}" alt="${escape(photo.alt)}"${responsive}${dimensions}${loading} decoding="async">`;
}

function picture(article, eager = false) {
  const sizes = eager ? '(max-width: 1160px) 94vw, 1120px'
    : '(max-width: 760px) 94vw, (max-width: 1200px) 36vw, 440px';
  return `<div class="article-photo">${imageMarkup(article.cover, sizes, eager)}</div>`;
}

export function sterilizationReadingStats(article, language) {
  const copy = sterilizationCopy[language];
  const text = [
    article.title, article.summary, article.intro, copy.photo,
    ...article.sections.flatMap(section => [
      section.title, ...(section.paragraphs ?? []),
      ...(section.subsections ?? []).flatMap(subsection => [subsection.title, ...subsection.paragraphs]),
      ...(section.photo?.caption ? [section.photo.caption] : [])
    ]),
    copy.local, copy.pricing, copy.glossary, copy.phrase,
    copy.compare, ...copy.table.flat(), copy.compareBody,
    copy.prepare, copy.discharge, ...copy.lists.flat(), copy.supplies, copy.supplyText,
    copy.homeTitle, copy.homeBody, copy.homePhoto, copy.alertTitle, copy.alertBody,
    copy.food, copy.foodBody, copy.profileTitle, copy.profileText
  ].join(' ').normalize('NFC').replace(/\s+/gu, ' ').trim();
  const words = [...new Intl.Segmenter(language, { granularity: 'word' }).segment(text)]
    .filter(segment => segment.isWordLike).length;
  return { characters: [...text].length, words, minutes: Math.max(1, Math.round(words / 200)) };
}

function sterilizationReadingLabels(article, language) {
  const { characters, minutes } = sterilizationReadingStats(article, language);
  const number = new Intl.NumberFormat(language).format(characters);
  const plural = new Intl.PluralRules(language).select(characters);
  const characterForms = {
    es: { one: 'carácter con espacios', other: 'caracteres con espacios' },
    ru: { one: 'символ с пробелами', few: 'символа с пробелами', other: 'символов с пробелами' },
    uk: { one: 'символ із пробілами', few: 'символи з пробілами', other: 'символів із пробілами' }
  }[language];
  const minuteLabel = { es: 'min de lectura', ru: 'мин чтения', uk: 'хв читання' }[language];
  return { length: number + ' ' + (characterForms[plural] ?? characterForms.other), time: '≈ ' + minutes + ' ' + minuteLabel };
}

export function journalCard(article, language) {
  const time = article.id === 'cat-neutering' ? sterilizationReadingLabels(article, language).time : article.time;
  return `<a class="article-card" href="${journalPath(language, article.id)}">${picture(article)}
    <div class="article-meta"><span>${escape(article.section)}</span><span>${escape(time)}</span></div>
    <h3>${escape(article.title)}</h3><p>${escape(article.summary)}</p><span class="article-card-cue">${shell[language].read} ${arrow}</span></a>`;
}

export function renderJournalList(language, category = '') {
  const copy = shell[language];
  const source = articles[language];
  const filters = ['', ...new Set(source.map(item => item.section))];
  return `<div class="page" data-no-translate>${crumbs(language)}<div class="journal-top">
    <h1 class="page-title">${copy.title}</h1><p class="journal-intro">${copy.description}</p>${languages(language)}
    <div class="journal-filters" role="group" aria-label="${copy.themes}">${filters.map(section => `<button type="button" class="pill${category === section ? ' active' : ''}" data-journal-category="${escape(section)}" aria-pressed="${category === section}">${escape(section || copy.all)}</button>`).join('')}</div></div>
    <div class="journal-grid">${source.filter(item => !category || item.section === category).map(item => journalCard(item, language)).join('')}</div></div>`;
}

function renderLinks(links, language) {
  return (links ?? []).map(link => {
    let path = link.articleId ? journalPath(language, link.articleId) : link.href;
    if (link.productId) {
      path = productHref(link.productId);
      if (link.variantId) path += `?variant=${encodeURIComponent(link.variantId)}`;
    }
    return `<p class="editorial-context-link"><a class="text-link" href="${escape(storefrontHref(path, language))}">${escape(link.label)} ${arrow}</a></p>`;
  }).join('');
}

function renderSection(section, language, interactive) {
  const photo = section.photo;
  return `<section class="editorial-section" id="${escape(section.id)}">
    <h2>${escape(section.title)}</h2>${interactive && section.id === 'recovery' ? renderSterilizationTools('recovery-start', language, escape) : ''}${paragraphs(section.paragraphs)}
    ${(section.subsections ?? []).map(subsection => `<h3>${escape(subsection.title)}</h3>${paragraphs(subsection.paragraphs)}${renderLinks(subsection.links, language)}`).join('')}
    ${photo ? `<figure class="editorial-figure">${imageMarkup({ width: 960, height: 640, ...photo }, '(max-width: 760px) 94vw, (max-width: 1000px) 70vw, 730px')}<figcaption>${escape(photo.caption)}</figcaption></figure>` : ''}
    ${renderLinks(section.links, language)}${interactive ? renderSterilizationTools(section.id, language, escape) : ''}</section>`;
}

export function renderJournalArticle(article, language) {
  const copy = shell[language];
  const { id } = article;
  const interactive = id === 'cat-neutering';
  const tools = sterilizationCopy[language];
  const reading = interactive ? sterilizationReadingLabels(article, language) : null;
  const byId = articles[language];
  const related = article.relatedIds
    ? article.relatedIds.map(relatedId => byId.find(item => item.id === relatedId)).filter(Boolean)
    : byId.filter(item => item.id !== id).slice(0, 2);
  const wordLabel = copy.words[new Intl.PluralRules(language).select(article.wordCount)] ?? copy.words.other;
  const shareButton = (service, label, symbol) => `<button type="button" data-article-share="${service}" data-article-id="${escape(id)}">${label} ${symbol}</button>`;
  return `<div class="page" data-no-translate>${crumbs(language, true)}
    <article class="editorial-article"${interactive ? ' data-journal-sterilization' : ''}>
      <header class="editorial-header"><div class="editorial-kicker"><span>${escape(article.section)}</span>${interactive ? '<span>' + tools.city + '</span>' : '<span>' + escape(article.time) + '</span>'}</div>
        <h1>${escape(article.title)}</h1><p class="editorial-deck">${escape(article.summary)}</p>
        <p class="editorial-byline">${interactive ? tools.byline + ' · <time datetime="2026-12-06">' + tools.updated + '</time>' + ' · ' + escape(reading.length) + ' · ' + escape(reading.time) : 'CatManDog <span>·</span> ' + article.wordCount + ' ' + wordLabel}</p>${languages(language, id)}
        ${interactive ? renderSterilizationTools('hero', language, escape) : ''}
      </header>
      <div class="editorial-cover${article.relatedIds ? ' editorial-photo-cover' : ''}">${picture(article, true)}</div>
      ${interactive ? '<p class="journal-cover-caption">' + tools.photo + '</p>' : ''}
      <div class="editorial-layout"><nav class="editorial-sidebar" aria-label="${copy.contents}">
        <h2>${copy.contents}</h2><ol>${article.sections.map(section => `<li><button type="button" data-article-jump="${escape(section.id)}">${escape(section.title)}</button></li>`).join('')}</ol>
      </nav><div class="editorial-body">
        <p class="editorial-intro">${escape(article.intro)}</p>${article.sections.map(section => renderSection(section, language, interactive)).join('')}
        ${interactive ? '' : `<aside class="editorial-takeaway"><h2>${escape(article.takeaway.title)}</h2><ul>${article.takeaway.items.map(item => `<li>${escape(item)}</li>`).join('')}</ul></aside>`}
        ${interactive ? renderSterilizationTools('feedback', language, escape) : journalCatalogLinks(id, language, escape, storefrontHref)}
        <div class="editorial-sources"><h2>${copy.sources}</h2><ul>${article.sources.map(source => `<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)} ${arrow}</a></li>`).join('')}</ul></div>
        <div class="editorial-share"><span>${copy.share}</span><div>${shareButton('telegram', 'Telegram', arrow)}${shareButton('whatsapp', 'WhatsApp', arrow)}${shareButton('copy', copy.copy, copyIcon)}</div></div>
        <a class="text-link editorial-back" href="${journalPath(language)}">${arrow} ${copy.all}</a>
      </div></div>
    </article>
    <section class="editorial-related"><div class="section-head"><h2>${copy.related}</h2><a class="text-link" href="${journalPath(language)}">${copy.journal}</a></div><div class="journal-grid">${related.map(item => journalCard(item, language)).join('')}</div></section>
  </div>`;
}
