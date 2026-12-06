import { sphynxRussian } from './journal-sphynx-ru.js';
import { sphynxSpanish } from './journal-sphynx-es.js';
import { sphynxUkrainian } from './journal-sphynx-uk.js';

const id = 'sphynx-food-label';
const media = '/media/journal';
const sources = [
  ['WSAVA - выбор корма', 'WSAVA - selección del alimento', 'https://wsava.org/global-guidelines/global-nutrition-guidelines/'],
  ['AAHA - питание, калорийность и оценка упитанности', 'AAHA - nutrición, calorías y condición corporal', 'https://www.aaha.org/wp-content/uploads/2021/06/new-2021-aaha-nutrition-and-weight-management-guidelines-with-ref.pdf'],
  ['Cornell Feline Health Center - кормление кошек', 'Cornell Feline Health Center - alimentación felina', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feeding-your-cat'],
  ['EFSA - терморегуляция кошек', 'EFSA - termorregulación en gatos', 'https://efsa.onlinelibrary.wiley.com/doi/full/10.2903/j.efsa.2023.8213'],
  ['EUR-Lex - маркировка кормов', 'EUR-Lex - etiquetado de alimentos para animales', 'https://eur-lex.europa.eu/eli/reg/2009/767/oj/spa'],
  ['FEDIAF - нормы питательных веществ в полнорационных кормах', 'FEDIAF - niveles de nutrientes en alimentos completos', 'https://europeanpetfood.org/self-regulation/nutritional-guidelines/'],
  ['VCA - выбор корма для котёнка и постепенный переход', 'VCA - elección del alimento para gatitos y transición gradual', 'https://vcahospitals.com/pediatric/kitten/nutrition/how-to-choose-the-right-kitten-food'],
  ['WSAVA - риски сырых рационов', 'WSAVA - riesgos de las dietas crudas', 'https://wsava.org/wp-content/uploads/2020/05/WSAVA-Global-Nutrition-Committee-Statement-on-Risks-of-Raw-Meat.pdf'],
  ['Royal Canin - Sphynx Adult', 'Royal Canin - Sphynx Adult', 'https://www.royalcanin.com/es/cats/products/retail-products/sphynx-adult-2556'],
  ['ACANA - Indoor Entrée', 'ACANA - Indoor Entrée', 'https://emea.acana.com/es-ES/para-gatos/eu-aca-indoor-entree-cat.html'],
  ['Purina - Pro Plan Sterilised Adult с лососем', 'Purina - Pro Plan Sterilised Adult con salmón', 'https://www.vetcenter.purina.es/products/pienso-para-gatos-esterilizados-renal-plus-rico-en-salmon'],
  ['LEONARDO - Finest Selection Pure Chicken', 'LEONARDO - Finest Selection Pure Chicken', 'https://es.leonardo-catfood.com/leonardo-finest-selection-puro-en-pollo-16-x-85-g-es']
];

const copies = { ru: sphynxRussian, es: sphynxSpanish, uk: sphynxUkrainian };
const ukrainianLabels = ['WSAVA - вибір корму', 'AAHA - харчування, калорійність і кондиція тіла', 'Cornell - годування котів', 'EFSA - терморегуляція котів', 'EUR-Lex - маркування кормів', 'FEDIAF - норми поживних речовин', 'VCA - вибір корму для кошеняти й перехід', 'WSAVA - ризики сирих раціонів', 'Royal Canin - Sphynx Adult', 'ACANA - Indoor Entrée', 'Purina - Pro Plan Sterilised Adult з лососем', 'LEONARDO - Finest Selection Pure Chicken'];
const details = {
  ru: {
    section: 'Питание',
    cover: 'Сфинкс ест из металлической миски на кухонном полу',
    photo: 'Рука ставит пакетик влажного корма рядом с металлической миской',
    caption: 'У влажного корма проверьте пометку completo или complementario'
  },
  es: {
    section: 'Nutrición',
    cover: 'Gato esfinge comiendo en un cuenco de metal en el suelo de la cocina',
    photo: 'Una mano coloca un sobre de comida húmeda junto a un cuenco de metal',
    caption: 'Comprueba si el alimento húmedo es completo o complementario'
  },
  uk: {
    section: 'Харчування',
    cover: 'Сфінкс їсть із металевої миски на кухонній підлозі',
    photo: 'Рука ставить пакетик вологого корму поруч із металевою мискою',
    caption: 'Перевірте, чи корм повнораціонний або додатковий'
  }
};

export function sphynxArticle(language) {
  const article = copies[language];
  const localized = details[language];
  return {
    ...article,
    id,
    section: localized.section,
    datePublished: '2026-11-28',
    dateModified: '2026-12-06',
    relatedIds: ['choosing-dog-harness', 'flea-tick-valencia'],
    checklistId: 'sphynx-feeding',
    cover: { src: media + '/sphynx-cover-v2.webp', alt: localized.cover },
    sections: article.sections.map(section => section.id === 'alimento-completo' ? {
      ...section,
      photo: { src: media + '/reading-the-pouch-v2.webp', alt: localized.photo, caption: localized.caption }
    } : section),
    sources: sources.map(([ru, es, url], index) => ({
      url, label: { ru, es, uk: ukrainianLabels[index] }[language]
    }))
  };
}
