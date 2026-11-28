const links = {
  home: [
    ['/producto/heybopet-besprovodnoi-fontan-3-l', { es: 'Fuente inalámbrica para el rincón de agua', ru: 'Беспроводная поилка для зоны с водой', uk: 'Бездротова поїлка для зони з водою' }],
    ['/producto/duvo-square-tunnel-kogtetochka', { es: 'Túnel rascador para descansar y rascar', ru: 'Туннель-когтеточка для отдыха и заточки когтей', uk: 'Тунель-кігтеточка для відпочинку й точіння кігтів' }]
  ],
  play: [
    ['/producto/duvo-pelota-premios-gato', { es: 'Pelota dispensadora de premios para gatos', ru: 'Мячик для лакомств для кошек', uk: 'М’ячик для ласощів для котів' }],
    ['/producto/duvo-pelota-tpr-sonido-perro', { es: 'Pelota sonora para perros', ru: 'Мячик со звуком для собак', uk: 'М’ячик зі звуком для собак' }]
  ],
  travel: [
    ['/producto/yagu-mochila-sorolla', { es: 'Mochila de transporte Yagu Sorolla', ru: 'Рюкзак-переноска Yagu Sorolla', uk: 'Рюкзак-переноска Yagu Sorolla' }]
  ]
};

const headings = { es: 'En el catálogo', ru: 'В каталоге', uk: 'У каталозі' };

export function journalCatalogLinks(id, language, escape, publicHref = url => url) {
  const products = links[id];
  if (!products) return '';
  const items = products.map(([url, labels]) => `<li><a href="${escape(publicHref(url, language))}">${escape(labels[language])}</a></li>`).join('');
  return `<section class="editorial-section"><h2>${headings[language]}</h2><ul>${items}</ul></section>`;
}
