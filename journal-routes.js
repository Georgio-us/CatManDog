export const journalLanguages = ['es', 'ru', 'uk', 'en'];

const roots = { es: '/revista', ru: '/ru/zhurnal', uk: '/uk/zhurnal', en: '/en/journal' };
const slugs = {
  home: ['home', 'dom-dlya-pitomtsa', 'dim-dlia-ulublentsia'],
  play: ['play', 'igry-s-pitomtsem', 'ihry-z-ulublentsem'],
  travel: ['travel', 'puteshestvie-s-pitomtsem', 'podorozh-z-ulublentsem'],
  'sphynx-food-label': ['comida-para-gato-esfinge', 'korm-dlya-sfinksa', 'korm-dlia-sfinksa'],
  'cat-neutering-recovery': ['cuidados-despues-esterilizacion-gatos', 'uhod-za-koshkoy-posle-sterilizatsii', 'dohliad-za-kishkoiu-pislia-sterylizatsii'],
  'cat-neutering': ['esterilizacion-gatos', 'sterilizatsiya-i-kastratsiya-koshek', 'sterylizatsiia-ta-kastratsiia-kotiv'],
  'choosing-cat-food': ['como-elegir-comida-para-gatos', 'kak-vybrat-korm-dlya-koshki', 'iak-obraty-korm-dlia-kishky'],
  'cat-water-intake': ['por-que-mi-gato-bebe-poca-agua', 'pochemu-koshka-malo-pyot', 'chomu-kishka-malo-pie'],
  'flea-tick-valencia': ['pulgas-garrapatas-gatos-perros', 'blohi-i-kleshchi-u-koshek-i-sobak', 'blokhy-i-klishchi-u-kotiv-ta-sobak'],
  'choosing-dog-harness': ['como-elegir-arnes-para-perros', 'kak-vybrat-shleyku-dlya-sobaki', 'iak-obraty-shleiu-dlia-sobaky']
};

export const journalIds = Object.keys(slugs);

export function journalPath(language, id) {
  const root = roots[language];
  if (!root || (id && !Object.hasOwn(slugs, id))) return null;
  return id ? `${root}/${language === 'en' ? id : slugs[id][journalLanguages.indexOf(language)]}` : root;
}

const routes = new Map(journalLanguages.flatMap(language => [
  [journalPath(language), { language, id: null }],
  ...journalIds.map(id => [journalPath(language, id), { language, id }])
]));

export function journalRoute(pathname) {
  return routes.get(pathname) ?? null;
}

export function legacyJournalRoute(pathname) {
  const match = /^\/(ru|uk)\/revista(?:\/(home|play|travel))?$/u.exec(pathname);
  return match ? { language: match[1], id: match[2] } : null;
}

export function legacyJournalId(hash) {
  const match = /^#\/journal(?:\/([a-z0-9-]+))?(\?.*)?$/u.exec(hash);
  return match && (!match[1] || Object.hasOwn(slugs, match[1])) ? { id: match[1], search: match[2] } : null;
}
