import { normalizeSearch } from './search-vocabulary.js';

const phrases = {
  ru: ['Корм для кошек','Корм для собак','Корм для стерилизованных кошек','Корм для котят','Корм для щенков','Сухой корм','Влажный корм','Наполнители','Лотки','Поилки','Фильтры для поилки','Переноски','Лакомства','Игрушки','Когтеточки','Лежанки','Автокормушки','Миски'],
  uk: ['Корм для котів','Корм для собак','Корм для стерилізованих котів','Корм для кошенят','Корм для цуценят','Сухий корм','Вологий корм','Наповнювачі','Лотки','Поїлки','Фільтри для поїлки','Переноски','Ласощі','Іграшки','Кігтеточки'],
  en: ['Cat food','Dog food','Food for neutered cats','Kitten food','Puppy food','Dry cat food','Dry dog food','Wet food','Cat litter','Litter trays','Water fountains','Water bowls','Carriers','Treats','Toys','Scratching posts'],
  es: ['Pienso para gatos','Pienso para perros','Pienso para gatos esterilizados','Pienso para gatitos','Pienso para cachorros','Comida para gatos','Comida para perros','Comida húmeda','Arena para gatos','Areneros','Fuentes','Bebederos','Transportines','Premios','Juguetes','Rascadores']
};

const brands = [
  ['Royal Canin','роял канин','роял канін'], ['Royal Canin Sterilised','роял канин стерилайзд','роял канін стерілайзд'],
  ['ACANA','акана'], ['ORIJEN','ориджен','оріджен'], ['Churu','чуру'], ['Uniko','унико','юнико','уніко'],
  ['HeyboPet','хейбопет'], ['Leonardo','леонардо'], ['Sanicat','саникэт','санікет']
];

export function giftSearch(value, lang) {
  const q = normalizeSearch(value);
  if (!/^(подар(ок|ки|очны[ие]|ун(ок|ки|ковии|кові))|новогоднии домик|(?:cat |dog )?gifts?|regalos?|sets? de regalo)( |$)/u.test(q)) return null;
  const pet = /собак|dog|perr/.test(q) ? 'perros' : /кош|кот|кіш|cat|gat/.test(q) ? 'gatos' : '';
  return { title: {ru:'Подарочные наборы',uk:'Подарункові набори',en: 'Gift sets', es:'Sets de regalo'}[lang], href: '/regalos' + (pet ? '#' + pet : '') };
}

export function completions(value, lang, available) {
  const q = normalizeSearch(value).replace(/\s+/g,' ');
  if (q.length < 2) return [];
  const results = [];
  for (const [label,...variants] of [...phrases[lang].map(term=>[term]), ...brands]) {
    const names = [label,...variants].map(normalizeSearch);
    if (!names.includes(q) && names.some(name=>name.startsWith(q)) && available(label)) results.push(label);
    if (results.length === 3) break;
  }
  return results;
}
