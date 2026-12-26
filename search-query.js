import { normalizeSearch, completeWord, searchIntent, searchWord } from './search-vocabulary.js';

const units = /(\d+(?:\.\d+)?)\s*(kg|кг|килограмм(?:а|ов)?|кілограм(?:и|ів)?|kilos?|kilogramos?|ml|мл|миллилитров|g|гр|г|грамм(?:а|ов)?|gramos?|l|л|литр(?:а|ов)?|літр(?:а|ів|и)?|litros?)(?!\p{L})/gu;
function measure(_, amount, unit) {
  const scale = /^(k|к)/.test(unit) || /^[lл]/.test(unit) ? 1000 : 1;
  return Math.round(Number(amount) * scale * 1000) / 1000 + (/^[lлmм]/.test(unit) ? 'ml' : 'g');
}

function words(value) {
  return normalizeSearch(value)
    .replace(/(\d)[,.](\d)/g, '$1.$2')
    .replace(units, measure)
    .replace(/royalcanin|роял[ь]?кан[иі]н/gu, 'royal canin')
    .replace(/heybo\s+pet|хеиб[оo]\s+пет/gu, 'heybopet')
    .replace(/hill['’]s/gu,'hills')
    .replace(/([а-яі])([oacepx])(?=[а-яі]|$|\s)/gu, (_, before, c) => before + 'оасерх'['oacepx'.indexOf(c)])
    .match(/\d+(?:\.\d+)?(?:ml|g)?|\p{L}+/gu) || [];
}

// Cache only static strings. Stock and prices are evaluated on every search.
const cache = new Map();
export function tokens(value) {
  if (cache.has(value)) return cache.get(value);
  const result = words(value).map(searchWord);
  if (cache.size >= 4096) cache.clear();
  cache.set(value, result);
  return result;
}

const keyboard = 'qwertyuiop[]asdfghjkl;\'zxcvbnm,.';
export function queryIntent(value) {
  let text = normalizeSearch(value);
  if (/^[а-я ]+$/.test(text)) {
    const latin = [...text].map(c => keyboard['ицукенгшщзхъфывапролджэячсмитьбю'.indexOf(c)] ?? c).join('');
    if (/^(royal canin|acana|orijen|churu|leonardo|uniko|sanicat|heybopet)$/.test(latin)) text = latin;
  }
  const cap = /(?:^|\s)(?:до|hasta|menos de|under|up to)\s*€?\s*(\d+(?:[.,]\d+)?)\s*(?:€|евро|євро|euros?)?$/u.exec(text);
  if (cap) text = text.slice(0,cap.index);
  text = text.replace(/\blitter (?:box(?:es)?|trays?)\b/gu, 'tray')
    .replace(/\bwater (fountains?|bowls?)\b/gu, '$1')
    .replace(/\bautomatic feeders?\b/gu, 'feeder')
    .replace(/\bscratching posts?\b/gu, 'scratcher')
    .replace(/(наполнитель|наповнювач) для (кошачьего |котячого )?туалета/u,'$1')
    .replace(/(фильтр[ы]?|фільтри?) для (фонтана|поилки|поїлки)/u,'$1 поилка')
    .replace(/маленького (котенка|щенка)/u,'$1')
    .replace(/чувствительного пищеварения/u,'digestive')
    .replace(/питьевои (фонтанчик|фонтан)/u,'$1');
  const parts = words(text).map(completeWord);
  if (parts[0] === 'royal' && ['к','c'].includes(parts[1])) parts[1] = 'canin';
  return {...searchIntent(parts), automatic: /автокормуш/u.test(text) || /automatic feeders?/iu.test(value), maxPrice:cap ? Number(cap[1].replace(',','.')) : Infinity};
}
