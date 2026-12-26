import { journalLanguages } from './journal-routes.js';
import { sphynxArticle } from './journal-sphynx.js';
import { catFoodPreview } from './journal-cat-food.js';
import { catRecoveryArticle } from './journal-cat-recovery.js';
import { catHydrationArticle } from './journal-cat-hydration.js';
import { dogHarnessPreview } from './journal-dog-harness.js';
import { fleaTickPreview } from './journal-flea-tick.js';
import { neuteringPreview } from './journal-neutering.js';

export function editorialBlockText([kind, content]) {
  if (kind === 'products') return content.flatMap(product => [product.name, product.size]);
  if (kind === 'links') return content.map(link => link.label);
  return kind === 'tool' ? [] : [content].flat(2);
}

function withReadingTime(article, language) {
  const wordCount = [
    article.title,
    article.summary,
    article.intro,
    ...article.sections.flatMap(section => [
      section.title,
      ...(section.paragraphs ?? []),
      ...(section.blocks ?? []).flatMap(editorialBlockText),
      ...(section.subsections ?? []).flatMap(subsection => [subsection.title, ...subsection.paragraphs])
    ]),
    ...(article.takeaway?.items ?? [])
  ].join(' ').split(/\s+/u).length;
  const minutes = Math.ceil(wordCount / 160);
  const minuteForms = language === 'uk'
    ? { one: 'хвилина', few: 'хвилини', many: 'хвилин', other: 'хвилин' }
    : { one: 'минута', few: 'минуты', many: 'минут', other: 'минут' };

  return {
    ...article,
    wordCount,
    time: language === 'en' ? `${minutes} min reading` : language === 'es'
      ? `${minutes} min de lectura`
      : `${minutes} ${minuteForms[new Intl.PluralRules(language).select(minutes)]}`
  };
}

export function newJournalArticles(language) {
  if (!journalLanguages.includes(language)) return [];
  return [
    dogHarnessPreview(language),
    fleaTickPreview(language),
    catHydrationArticle(language),
    catFoodPreview(language),
    catRecoveryArticle(language),
    neuteringPreview(language),
    sphynxArticle(language)
  ].map(article => withReadingTime(article, language));
}
