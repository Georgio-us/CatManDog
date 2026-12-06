import { storefrontHref } from './storefront-language-routes.js';
import { productHref } from './seo-products.js';

export const sterilizationCopy = {
  es: {
    discharge: 'Antes de salir de la clínica',
    checklist: ['Cuándo ofrecer agua y su primera comida', 'Nombre, dosis y horario del próximo medicamento', 'Cómo proteger la incisión y cuándo retirar la protección', 'Fecha de revisión', 'Teléfono de urgencias'],
    supplies: 'Un transportín para el viaje', product: 'Transportín blando Angelpet',
    homePhoto: 'Un cuenco en el suelo queda al alcance sin tener que saltar',
    city: 'València, España', byline: 'Redacción de CatManDog', updated: '6 de diciembre de 2026',
    open: 'Abrir lista para la clínica',
    compare: 'Cómo difiere la recuperación en gatas y gatos',
    table: [['Qué cambia', 'Gata', 'Gato'], ['Dónde suele estar la incisión', 'En el abdomen o en un costado', 'En el escroto en una castración habitual'], ['Protección', 'Un body o un collar según la ubicación de la incisión', 'Un body abdominal puede dejar la zona expuesta'], ['Vuelta al juego', 'Según la fecha indicada al alta', 'Según la fecha indicada al alta']],
    add: 'Añadir al carrito',
    photo: 'Body posoperatorio para proteger la incisión abdominal',
    profileTitle: 'Guarda el perfil de tu gato', profileText: 'En el perfil puedes guardar su fecha de nacimiento y los datos que usas para elegir su alimentación.',
    profile: 'Abrir el perfil de mi mascota', reminder: 'Guardar la revisión en mi calendario', date: 'Fecha de revisión',
  },
  ru: {
    discharge: 'Что записать при выписке',
    checklist: ['Когда предложить воду и первую еду', 'Название, доза и время следующего приёма лекарства', 'Чем защитить разрез и когда снять защиту', 'Дата осмотра', 'Телефон для срочных вопросов'],
    supplies: 'Переноска для поездки', product: 'Мягкая переноска Angelpet',
    homePhoto: 'Миска на полу доступна без прыжка',
    city: 'Валенсия, Испания', byline: 'Редакция CatManDog', updated: '6 декабря 2026',
    open: 'Открыть чек-лист для клиники',
    compare: 'Чем отличается восстановление у кошки и кота',
    table: [['Что сравниваем', 'Кошка', 'Кот'], ['Где обычно разрез', 'На животе или на боку', 'На мошонке при обычной кастрации'], ['Чем защищают', 'Попоной или воротником в зависимости от места разреза', 'Попона на животе может оставить разрез открытым'], ['Когда снова играть', 'С даты, указанной при выписке', 'С даты, указанной при выписке']],
    phrase: '¿Qué incluye el precio de la esterilización? ¿Incluye la analítica preoperatoria, la medicación y la revisión?',
    add: 'В корзину',
    photo: 'Попона закрывает разрез на животе',
    profileTitle: 'Сохраните профиль кошки', profileText: 'В Кабинете питомца можно сохранить дату рождения кошки и данные о её кормлении.',
    profile: 'Открыть Кабинет питомца', reminder: 'Сохранить осмотр в календарь', date: 'Дата осмотра',
  },
  uk: {
    discharge: 'Що записати під час виписки',
    checklist: ['Коли запропонувати воду й першу їжу', 'Назва, доза й час наступного прийому ліків', 'Чим захистити розріз і коли зняти захист', 'Дата огляду', 'Номер телефону для термінових питань'],
    supplies: 'Переноска для поїздки', product: 'М’яка переноска Angelpet',
    homePhoto: 'Миска на підлозі доступна без стрибка',
    city: 'Валенсія, Іспанія', byline: 'Редакція CatManDog', updated: '6 грудня 2026',
    open: 'Відкрити чекліст для клініки',
    compare: 'Чим відрізняється відновлення кішки й кота',
    table: [['Що порівнюємо', 'Кішка', 'Кіт'], ['Де зазвичай розріз', 'На животі або збоку', 'На мошонці за звичайної кастрації'], ['Чим захищають', 'Попоною або коміром залежно від місця розрізу', 'Попона на животі може залишити розріз відкритим'], ['Коли знову гратися', 'Від дати, вказаної під час виписки', 'Від дати, вказаної під час виписки']],
    phrase: '¿Qué incluye el precio de la esterilización? ¿Incluye la analítica preoperatoria, la medicación y la revisión?',
    add: 'До кошика',
    photo: 'Попона закриває розріз на животі',
    profileTitle: 'Збережіть профіль кішки', profileText: 'У Кабінеті улюбленця можна зберегти дату народження кішки й дані про її годування.',
    profile: 'Відкрити Кабінет улюбленця', reminder: 'Зберегти огляд у календар', date: 'Дата огляду',
  }
};


export function renderSterilizationTools(placement, language, escape) {
  const c = sterilizationCopy[language];
  const localized = path => escape(storefrontHref(path, language));
  const external = (href, label) => '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';

  if (placement === 'hero') return '<div class="journal-actions"><button type="button" class="journal-action" data-article-jump="journal-prep">' +
    c.open + '</button></div>';
  if (placement === 'cost') return (language === 'es' ? '' : '<blockquote lang="es">' + c.phrase + '</blockquote>') +
    '<div class="journal-actions">' +
    external('https://www.clinicaveterinariawaksman.com/campana-de-esterilizacion', 'Doctor Waksman') +
    external('https://veterinarioausiasmarch.es/servicios/esterilizacion-y-castracion-de-perros-y-gatos-en-valencia/', 'Ausiàs March') +
    external('https://vetclinica.es/', 'Pérez-Muchkin') + '</div>';
  if (placement === 'procedure') return '<div class="journal-table-wrap"><table class="journal-table"><caption>' +
    c.compare + '</caption><thead><tr>' + c.table[0].map(cell => '<th scope="col">' + cell + '</th>').join('') +
    '</tr></thead><tbody>' + c.table.slice(1).map(row => '<tr><th scope="row">' + row[0] + '</th><td>' +
      row[1] + '</td><td>' + row[2] + '</td></tr>').join('') + '</tbody></table></div>';
  if (placement === 'carrier') {
    const sku = 'cmd-market-008';
    const url = productHref(sku) + '?variant=' + sku;
    return '<aside class="journal-panel"><h3>' + c.supplies + '</h3><div class="journal-shop-grid">' +
      '<div class="journal-shop-item" data-journal-sku="' + sku + '"><a data-journal-product data-journal-next="product" href="' + localized(url) +
      '"><strong>' + c.product + '</strong><span>45 × 28 × 28 cm</span></a><span data-journal-price></span>' +
      '<button type="button" class="journal-action" data-add-variant="' + sku + '" data-product-id="' + sku + '" hidden>' +
      c.add + '</button></div></div></aside>';
  }
  if (placement === 'preparation') return '<aside id="journal-prep" class="journal-panel">' +
    '<fieldset class="journal-checklist" data-journal-list="1"><legend>' + c.discharge + '</legend>' +
    c.checklist.map((item, index) => '<label><input type="checkbox" data-journal-check="' + index +
      '"><span>' + item + '</span></label>').join('') + '</fieldset>' +
    '<form data-journal-calendar><label>' + c.date + '<input type="date" name="date" required></label>' +
    '<button type="submit" class="journal-action secondary">' + c.reminder + '</button></form></aside>';
  if (placement === 'recovery') return '<figure class="editorial-figure"><img src="/media/journal/cat-drinking-water.webp" alt="' + escape(c.homePhoto) +
    '" width="960" height="640" loading="lazy"><figcaption>' + c.homePhoto + '</figcaption></figure>' +
    '<aside class="journal-panel"><h3>' + c.profileTitle + '</h3><p>' + c.profileText +
    '</p><a class="journal-action" data-journal-profile href="' + localized('/#/account') + '">' + c.profile + '</a></aside>';
  return '';
}
