import { normalizeSearch } from './search-vocabulary.js';
import { queryIntent, tokens } from './search-query.js';
export { normalizeSearch };

const foodQueries = new Map([
  ['food', 'all'], ['pet food', 'all'], ['dry food', 'dry'], ['kibble', 'dry'], ['wet food', 'wet'],
  ['корм', 'all'], ['корма', 'all'], ['alimentacion', 'all'], ['comida', 'all'],
  ['сухой корм', 'dry'], ['сухий корм', 'dry'], ['сухий корм для тварин', 'dry'], ['pienso seco', 'dry'], ['comida seca', 'dry'], ['alimento seco', 'dry'], ['pienso', 'dry'],
  ['влажный корм', 'wet'], ['мокрый корм', 'wet'], ['вологий корм', 'wet'], ['comida humeda', 'wet'], ['alimento humedo', 'wet'],
].map(([query, type]) => [normalizeSearch(query), type]));

export function foodCategoryForQuery(value) {
  return foodQueries.get(normalizeSearch(value).replace(/\s+/g, ' ')) || null;
}

export function matchesFoodCategory(product, foodType) {
  return product.category === 'Корм' && (foodType === 'all' || product.foodType === foodType);
}

function nearWord(a, b) {
  if (a.length < 4 || /^\d/.test(a) || /^\d/.test(b) || Math.abs(a.length - b.length) > 1) return false;
  if (a.length !== b.length) {
    const [short, long] = a.length < b.length ? [a, b] : [b, a];
    const index = [...short].findIndex((letter, i) => letter !== long[i]);
    return index < 0 || short.slice(index) === long.slice(index + 1);
  }
  const differences = [...a].map((letter, i) => letter !== b[i] ? i : -1).filter(i => i >= 0);
  if (differences.length === 1) return true;
  const [i, j] = differences;
  return differences.length === 2 && j === i + 1 && a[i] === b[j] && a[j] === b[i];
}

function scoreWords(query, words, fuzzyWords = []) {
  let score = 0;
  let typos = 0;
  for (const word of query) {
    if (words.includes(word)) score += 4;
    else if (!/^\d/.test(word) && (word.length >= 2 || query.length > 1) && words.some(w => w.startsWith(word))) score += 2;
    else if (typos === 0 && fuzzyWords.some(w => nearWord(word, w))) { typos++; score++; }
    else return -Infinity;
  }
  return score - typos * 10;
}

export function searchCatalog(entries, value, { alternatives = false } = {}) {
  const intent = queryIntent(value);
  if (!intent.terms.length) return [];
  const hits = [];
  for (const entry of entries) {
    if (!intent.accepts(entry.product, entry.group)) continue;
    const query = entry.product ? intent.keywords : intent.terms;
    if (intent.automatic && !/таймер|автокормуш|automatic|temporizador/i.test(entry.title + ' ' + entry.product?.name)) continue;
    const packs = query.filter(word => /^\d+(?:\.\d+)?(?:g|ml)$/.test(word));
    let best = null;
    const title = tokens(entry.title);
    const brand = tokens(entry.brand);
    const details = tokens(entry.details);
    const phrase = title.join(' ').startsWith(query.join(' '));
    for (const variant of entry.variants) {
      if (intent.maxPrice !== Infinity && !(variant.available && variant.sku?.price <= intent.maxPrice)) continue;
      const label = tokens(variant.label);
      if (packs.some(word => !label.includes(word) && (entry.variants.length > 1 || !title.includes(word)))) continue;
      const identity = [...title, ...brand, ...label];
      const words = [...identity, ...details];
      const score = scoreWords(query, words, identity);
      if (!Number.isFinite(score)) continue;
      const primary = Number.isFinite(scoreWords(query, identity));
      const exact = Number.isFinite(scoreWords(query, words));
      const rank = score + (primary ? 8 : 0) + (phrase ? 6 : 0);
      if (!best || rank > best.rank || (rank === best.rank && variant.available && !best.variant.available)) best = { entry, variant, rank, exact, primary };
    }
    if (best) hits.push(best);
  }
  hits.sort((a, b) => Number(b.variant.available) - Number(a.variant.available) || b.rank - a.rank);
  if (hits.some(hit => hit.exact && hit.primary && hit.variant.available)) {
    return hits.filter(hit => hit.exact && hit.primary);
  }
  if (hits.some(hit => hit.exact)) return hits.filter(hit => hit.exact);
  if (hits.length || !alternatives || intent.maxPrice !== Infinity) return hits;
  const anchor = intent.keywords.filter(word => word.length >= 3 && !/^\d/.test(word));
  return entries.flatMap(entry => {
    if (!intent.accepts(entry.product, entry.group)) return [];
    const words = tokens([entry.title, entry.brand].join(' '));
    const rank = anchor.filter(word => words.includes(word)).length;
    const variant = entry.variants.find(item => item.available);
    return rank && rank === anchor.length && variant ? [{ entry, variant, rank, alternative: true }] : [];
  }).sort((a, b) => b.rank - a.rank);
}
