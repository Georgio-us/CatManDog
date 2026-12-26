import { renderJournalCalendar, renderJournalChecklist, renderJournalChecklistProgress, renderJournalProducts } from './journal-article-tools.js';
import { renderJournalFeedback } from './journal-feedback-ui.js';
import { storefrontHref } from './storefront-language-routes.js';
import { articles as articlesRu } from './journal-content.js';
import { articlesEs } from './journal-content-es.js';
import { articlesEn } from './journal-content-en.js';
import { articlesUk } from './journal-content-uk.js';
import { journalCatalogLinks } from './journal-catalog-links.js';
import { withJournalPhotos } from './journal-photos.js';
import { editorialBlockText, newJournalArticles } from './journal-new-articles.js';
import { journalLanguages, journalPath } from './journal-routes.js';
import { productHref } from './seo-products.js';
import { renderSterilizationTools, sterilizationCopy } from './journal-sterilization-tools.js';

const escape = value => String(value).replace(/[&<>"']/gu, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const arrow = icon('M4 12h16m-6-6 6 6-6 6');
const copyIcon = icon('M8 8h13v13H8zM5 16H3V3h13v2');
const shell = {
  en: {
    title: "Pet journal", start: "Home", journal: 'Journal',
    description: "Tips on food, health, care and walks for those living with cats and dogs",
    all: "All articles", themes: "Journal topics", read: "Read article", contents: "In this article",
    sources: 'Sources', share: "Share article", copy: "Copy Link", related: "Keep reading",
    languages: "Article languages", foodChecklist: "What to check before placing the order"
  },
  es: {
    title: 'Revista de mascotas', start: 'Inicio', journal: 'Revista',
    description: 'Consejos sobre alimentación, salud, cuidados y paseos para quienes viven con gatos y perros',
    all: 'Todos los artículos', themes: 'Temas de la revista', read: 'Leer artículo', contents: 'En este artículo',
    sources: 'Fuentes', share: 'Compartir artículo', copy: 'Copiar enlace', related: 'Sigue leyendo',
    languages: 'Idiomas del artículo', foodChecklist: 'Qué comprobar antes de hacer el pedido'
  },
  ru: {
    title: 'Журнал о питомцах', start: 'Главная', journal: 'Журнал',
    description: 'Практические советы о питании, здоровье, уходе и прогулках с кошками и собаками',
    all: 'Все материалы', themes: 'Темы журнала', read: 'Читать статью', contents: 'В этой статье',
    sources: 'Источники', share: 'Поделиться статьёй', copy: 'Скопировать ссылку', related: 'Читайте дальше',
    languages: 'Языки статьи', foodChecklist: 'Что проверить перед заказом'
  },
  uk: {
    title: 'Журнал про улюбленців', start: 'Головна', journal: 'Журнал',
    description: 'Практичні поради про харчування, здоров’я, догляд і прогулянки з котами та собаками',
    all: 'Усі матеріали', themes: 'Теми журналу', read: 'Читати статтю', contents: 'У цій статті',
    sources: 'Джерела', share: 'Поділитися статтею', copy: 'Скопіювати посилання', related: 'Читайте також',
    languages: 'Мови статті', foodChecklist: 'Що перевірити перед замовленням'
  }
};

const original = { en: articlesEn, es: articlesEs, ru: articlesRu, uk: articlesUk };
const articles = Object.fromEntries(journalLanguages.map(language => [
  language,
  [...newJournalArticles(language), ...original[language].map(article => withJournalPhotos(article, language))]
]));

const relatedArticleIds = {
  home: ['play', 'travel'],
  play: ['home', 'cat-water-intake'],
  travel: ['choosing-dog-harness', 'flea-tick-valencia'],
  'sphynx-food-label': ['choosing-cat-food', 'cat-water-intake'],
  'choosing-cat-food': ['cat-water-intake', 'sphynx-food-label'],
  'cat-water-intake': ['choosing-cat-food', 'home'],
  'flea-tick-valencia': ['choosing-dog-harness', 'travel'],
  'choosing-dog-harness': ['travel', 'flea-tick-valencia']
};

export const journalCopy = language => shell[language];
export const journalArticles = language => articles[language];

const paragraphs = text => (text ?? []).map(value => `<p>${escape(value)}</p>`).join('');
const languageNames = { en: "English", es: 'Español', ru: 'Русский', uk: 'Українська' };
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

function journalReadingMinutes(article, language) {
  if (article.readingWordCount) return Math.max(1, Math.round(article.readingWordCount / 200));
  const copy = sterilizationCopy[language];
  const hasEditorialBlocks = article.sections.some(section => section.blocks);
  const text = [
    article.title, article.summary, article.intro,
    ...article.sections.flatMap(section => [
      section.title, ...(section.paragraphs ?? []),
      ...(section.blocks ?? []).flatMap(editorialBlockText).map(value => value.replace(/<br>/gu, ' ')),
      ...(section.subsections ?? []).flatMap(subsection => [
        subsection.title, ...subsection.paragraphs,
        ...(subsection.products ?? []).flatMap(product => [product.name, product.size])
      ]),
      ...(section.photo?.caption ? [section.photo.caption] : [])
    ]),
    article.profile, article.takeaway?.title, ...(article.takeaway?.items ?? []),
    ...(article.id === 'cat-neutering' && !hasEditorialBlocks ? [
      language === 'en' ? '' : language === 'es' ? '' : copy.phrase, copy.photo,
      copy.compare, ...copy.table.flat(), copy.discharge, ...copy.checklist,
      copy.supplies, copy.product, copy.homePhoto, copy.profileTitle, copy.profileText
    ] : [])
  ].join(' ').normalize('NFC').replace(/\s+/gu, ' ').trim();
  const words = [...new Intl.Segmenter(language, { granularity: 'word' }).segment(text)]
    .filter(segment => segment.isWordLike).length;
  return Math.max(1, Math.round(words / 200));
}

function journalReadingTime(article, language) {
  const minutes = journalReadingMinutes(article, language);
  const minuteLabel = { en: "min read", es: 'min de lectura', ru: 'мин чтения', uk: 'хв читання' }[language];
  return '≈ ' + minutes + ' ' + minuteLabel;
}

export function journalCard(article, language, related = false) {
  const time = journalReadingTime(article, language);
  return `<a class="article-card"${related ? ' data-journal-next="article"' : ''} href="${journalPath(language, article.id)}">${picture(article)}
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
    return `<p class="editorial-context-link"><a class="text-link" href="${escape(storefrontHref(path, language))}"${link.articleId ? ' data-journal-next="article"' : link.productId ? ' data-journal-next="product"' : ''}>${escape(link.label)} ${arrow}</a></p>`;
  }).join('');
}

const foodArticleLinks = {
  en: ["Choosing food for a Sphynx cat", "Why cats drink so little water", "What to watch for after neutering", "CatManDog pet profile"],
  es: ['Cómo elegir alimento para un gato esfinge', 'Por qué mi gato bebe poca agua', 'Qué vigilar en las primeras horas tras la esterilización', 'perfil de tu mascota en CatManDog'],
  ru: ['Как подобрать корм сфинксу', 'Почему кошка мало пьёт', 'Что важно в первые часы после стерилизации', 'Кабинете питомца CatManDog'],
  uk: ['Як обрати корм для сфінкса', 'Чому кішка мало п’є', 'Що важливо в перші години після стерилізації', 'Кабінеті улюбленця CatManDog']
};

function renderEditorialInline(text, language) {
  const [sphynx, water, neutering, profile] = foodArticleLinks[language];
  const links = {
    'Ветеринарные клиники Валенсии': ['/#/useful/clinics', ''],
    'Как выбрать корм для кошки и когда его менять': [journalPath(language, 'choosing-cat-food'), ' data-journal-next="article"'],
    'Cómo elegir comida para tu gato y cuándo cambiarla': [journalPath(language, 'choosing-cat-food'), ' data-journal-next="article"'],
    'Як обрати корм для кішки й коли його змінювати': [journalPath(language, 'choosing-cat-food'), ' data-journal-next="article"'],
    'Perfil de tu mascota en CatManDog': ['/#/account', ' data-journal-profile'],
    'Кабінеті улюбленця CatManDog': ['/#/account', ' data-journal-profile'],
    'Кабинет питомца CatManDog': ['/#/account', ' data-journal-profile'],
    'Кабинете питомца CatManDog': ['/#/account', ' data-journal-profile'],
    'ACANA Indoor Entrée': [productHref('acana-indoor') + '?variant=acana-indoor-1800g', ' data-journal-next="product"'],
    'LEONARDO Finest Selection Pure Chicken': [productHref('leonardo-wet-pure-chicken') + '?variant=leonardo-wet-pure-chicken-85g', ' data-journal-next="product"'],
    [sphynx]: [journalPath(language, 'sphynx-food-label'), ' data-journal-next="article"'],
    [water]: [journalPath(language, 'cat-water-intake'), ' data-journal-next="article"'],
    [neutering]: [journalPath(language, 'cat-neutering'), ' data-journal-next="article"'],
    [profile]: ['/#/account', ' data-journal-profile']
  };
  return text.split(/(\*\*[^]*?\*\*|\*[^*]+\*|<br>|\[[^\]]+\])/gu).map(part => {
    if (part.startsWith('**')) return '<strong>' + renderEditorialInline(part.slice(2, -2), language) + '</strong>';
    if (part.startsWith('*')) return '<em>' + renderEditorialInline(part.slice(1, -1), language) + '</em>';
    if (part === '<br>') return '<br>';
    const label = part.slice(1, -1);
    const link = part.startsWith('[') && Object.hasOwn(links, label) && links[label];
    return link ? '<a class="text-link"' + link[1] + ' href="' +
      escape(storefrontHref(link[0], language)) + '">' + escape(label) + '</a>' : escape(part);
  }).join('');
}

function renderEditorialBlock([kind, content, anchor], language) {
  const inline = text => renderEditorialInline(text, language);
  switch (kind) {
    case 'heading': return '<h3' + (anchor ? ' id="' + escape(anchor) + '"' : '') + '>' + inline(content) + '</h3>';
    case 'paragraph': return '<p>' + inline(content) + '</p>';
    case 'quote': return '<blockquote><p>' + inline(content) + '</p></blockquote>';
    case 'bullets':
    case 'ordered': {
      const tag = kind === 'ordered' ? 'ol' : 'ul';
      return '<' + tag + '>' + content.map(item => '<li>' + inline(item) + '</li>').join('') + '</' + tag + '>';
    }
    case 'table': {
      const [header, ...rows] = content;
      return '<div class="journal-table-wrap" tabindex="0"><table class="journal-table"><thead><tr>' +
        header.map(cell => '<th scope="col">' + inline(cell) + '</th>').join('') +
        '</tr></thead><tbody>' + rows.map(([label, ...cells]) => '<tr><th scope="row">' + inline(label) + '</th>' +
          cells.map(cell => '<td>' + inline(cell) + '</td>').join('') + '</tr>').join('') +
        '</tbody></table></div>';
    }
    case 'products': return renderJournalProducts(content, language, escape);
    case 'links': return renderLinks(content, language);
    case 'food-checklist': return '<aside class="journal-panel">' +
      renderJournalChecklist('food-order', shell[language].foodChecklist, content, escape, false, inline) + '</aside>';
    case 'tool': return renderSterilizationTools(content, language, escape);
    case 'checklist': {
      const [intro, ...items] = content;
      return renderSterilizationTools('preparation', language, escape, items, intro);
    }
    default: throw new Error('Unsupported editorial block: ' + kind);
  }
}

function renderSection(section, language, interactive) {
  const photo = section.photo;
  const figure = photo ? `<figure class="editorial-figure">${imageMarkup({ width: 960, height: 640, ...photo }, '(max-width: 760px) 94vw, (max-width: 1000px) 70vw, 730px')}<figcaption>${escape(photo.caption)}</figcaption></figure>` : '';
  if (section.blocks) {
    return '<section class="editorial-section" id="' + escape(section.id) + '"><h2>' +
      escape(section.title) + '</h2>' + section.blocks.map(block => renderEditorialBlock(block, language)).join('') +
      figure + renderLinks(section.links, language) + '</section>';
  }
  return `<section class="editorial-section" id="${escape(section.id)}">
    <h2>${escape(section.title)}</h2>${paragraphs(section.paragraphs)}
    ${(section.subsections ?? []).map((subsection, index) => `<h3>${escape(subsection.title)}</h3>${paragraphs(subsection.paragraphs)}${subsection.products ? renderJournalProducts(subsection.products, language, escape) : ''}${renderLinks(subsection.links, language)}${interactive && section.id === 'preparation' && index === 0 ? renderSterilizationTools('carrier', language, escape) : ''}`).join('')}
    ${figure}
    ${renderLinks(section.links, language)}${interactive ? renderSterilizationTools(section.id, language, escape) : ''}</section>`;
}

export function renderJournalArticle(article, language) {
  const copy = shell[language];
  const { id } = article;
  const interactive = id === 'cat-neutering';
  const checklistId = article.checklistId ?? (id === 'cat-water-intake' ? 'water-at-home' : null);
  const tools = sterilizationCopy[language];
  const articleDate = article.dateModified ?? article.datePublished;
  const lastUpdated = articleDate && new Intl.DateTimeFormat(language, {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(new Date(articleDate));
  const reading = journalReadingTime(article, language);
  const byId = articles[language];
  const related = (article.relatedIds ?? relatedArticleIds[id] ?? [])
    .map(relatedId => byId.find(item => item.id === relatedId)).filter(Boolean);
  const shareButton = (service, label, symbol) => `<button type="button" data-article-share="${service}" data-article-id="${escape(id)}">${label} ${symbol}</button>`;
  return `<div class="page" data-no-translate>${crumbs(language, true)}
    <article class="editorial-article" data-journal-article="${escape(id)}"${interactive ? ' data-journal-sterilization' : ''}>
      <header class="editorial-header"><div class="editorial-kicker"><span>${escape(article.section)}</span>${interactive ? '<span>' + tools.city + '</span>' : ''}</div>
        <h1>${escape(article.title)}</h1><p class="editorial-deck">${escape(article.summary)}</p>
        <p class="editorial-byline">${tools.byline}${lastUpdated ? ' · <time datetime="' + escape(articleDate) + '">' + escape(lastUpdated) + '</time>' : ''} · ${escape(reading)}</p>${languages(language, id)}
        ${interactive ? renderSterilizationTools('hero', language, escape) : ''}
      </header>
      <div class="editorial-cover${article.relatedIds ? ' editorial-photo-cover' : ''}">${picture(article, true)}</div>
      ${interactive ? '<p class="journal-cover-caption">' + tools.photo + '</p>' : ''}
      <div class="editorial-layout"><nav class="editorial-sidebar" aria-label="${copy.contents}">
        <h2>${copy.contents}</h2><ol>${article.sections.map(section => `<li><button type="button" data-article-jump="${escape(section.id)}">${escape(section.title)}</button></li>`).join('')}</ol>
      </nav><div class="editorial-body">
        ${article.intro ? `<p class="editorial-intro">${escape(article.intro)}</p>` : ''}${article.sections.map(section => renderSection(section, language, interactive)).join('')}
        ${checklistId ? `<aside class="journal-panel">${renderJournalChecklist(checklistId, article.takeaway.title, article.takeaway.items, escape)}
          ${article.checklistProgress ? renderJournalChecklistProgress(article.takeaway.items.length, article.checklistProgress, escape) : ''}
          ${article.calendar ? renderJournalCalendar(article.calendar, escape) : ''}</aside>`
          : interactive || !article.takeaway ? '' : `<aside class="editorial-takeaway"><h2>${escape(article.takeaway.title)}</h2><ul>${article.takeaway.items.map(item => `<li>${escape(item)}</li>`).join('')}</ul></aside>`}
        ${interactive ? '' : journalCatalogLinks(id, language, escape, storefrontHref)}
        ${article.profile ? `<aside class="journal-panel"><p>${renderEditorialInline(article.profile, language)}</p></aside>` : ''}
        ${renderJournalFeedback(id, language, escape)}
        <div class="editorial-sources"><h2>${copy.sources}</h2><ul>${article.sources.map(source => `<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)} ${arrow}</a></li>`).join('')}</ul></div>
        <div class="editorial-share"><span>${copy.share}</span><div>${shareButton('telegram', 'Telegram', arrow)}${shareButton('whatsapp', 'WhatsApp', arrow)}${shareButton('copy', copy.copy, copyIcon)}</div></div>
        <a class="text-link editorial-back" href="${journalPath(language)}">${arrow} ${copy.all}</a>
      </div></div>
    </article>
    <section class="editorial-related"><div class="section-head"><h2>${copy.related}</h2><a class="text-link" href="${journalPath(language)}">${copy.journal}</a></div><div class="journal-grid">${related.map(item => journalCard(item, language, true)).join('')}</div></section>
  </div>`;
}
