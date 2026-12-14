// Confirmed retail prices include IVA. No purchase quote or warehouse stock is implied.
const travel = 'Переноски';
const care = 'Уход';
const bowls = 'Миски и поилки';
const size = 'Размер';
const option = 'Вариант';
const copy = { es: {}, uk: {} };
function text([ru, es, uk]) {
  copy.es[ru] = es;
  copy.uk[ru] = uk;
  return ru;
}
function sku(photo, price, label, ean, article) {
  return { photo, price, label: text(label), ...(ean && { ean }), ...(article && { article }) };
}
const dimensions = value => [value + ' см', value + ' cm', value + ' см'];
function family(key, slug, brand, pet, category, optionLabel, title, body, fact, formats) {
  const id = 'cmd-local-' + key;
  const name = text(title);
  const description = text(body);
  const details = [text(fact)];
  const localized = Object.fromEntries(Object.entries(copy).map(([lang, dict]) =>
    [lang, { name: dict[name], description: dict[description], details: details.map(d => dict[d]) }]));
  const common = { name, brand, pet, category, isReal: true, description, details };
  const variants = formats.map(({photo, price, ...format}) => ({
    ...common, ...format, id: id + '-' + photo,
    image: { src: 'https://img.catmandog.es/assets/market/2026-12-14/' + photo.slice(0, 2) + '-studio.webp',
      alt: text([name + ' - ' + format.label,
        localized.es.name + ' - ' + copy.es[format.label], localized.uk.name + ' - ' + copy.uk[format.label]]), generated: true, presentation: 'editorial' },
    price, priceStatus: 'confirmed', purchasePriceStatus: 'unknown',
    retailPrice: { amount: price, currency: 'EUR', type: 'retail', status: 'owner_approved',
      taxIncluded: true, shippingIncluded: false },
    saleStatus: 'available', availabilityStatus: 'source_on_demand', sourceOrderable: true
  }));
  return { ...common, id, slug, line: brand, localized, isNew: true, optionLabel, variants,
    sizes: variants.map(v => v.label), defaultVariantId: variants[0].id, image: variants[0].image,
    marketSource: { kind: 'in_person_wholesale_market', ownerConfirmedAt: '2026-12-14' } };
}

export const decemberProducts = [
  family('stroller', 'cochecito-crema-tres-ruedas-perros', '', 'dog', travel, 'Цвет',
    ['Трёхколёсная коляска для собак','Cochecito de tres ruedas para perros','Триколісний візок для собак'],
    ['Кремовая коляска для прогулок с собакой. Через сетку в капюшоне видно питомца, а в нижнюю корзину можно положить поилку и поводок.',
     'Cochecito de color crema para pasear con tu perro. La malla de la capota permite verlo durante el paseo y la cesta inferior deja sitio para el bebedero y la correa.',
     'Кремовий візок для прогулянок із собакою. Крізь сітку в капюшоні видно улюбленця, а в нижній кошик можна покласти поїлку й повідець.'],
    ['Лоток у ручки для мелочей','Bandeja junto al manillar para objetos pequeños','Лоток біля ручки для дрібниць'],
    [sku('01',147.95,['Кремовая','Crema','Кремовий'])]),
  family('stripes','cama-monoblok-rayas-bordes-elevados','','both','Игрушки и аксессуары',option,
    ['Лежанка Cama Monoblok в полоску','Cama Monoblok de rayas con bordes elevados','Смугаста лежанка Cama Monoblok'],
    ['Мягкие бортики окружают спальное место со всех сторон. На них удобно положить голову, когда кошка или собака отдыхает свернувшись клубком.',
     'Los bordes acolchados rodean toda la zona de descanso. El perro o el gato puede apoyar la cabeza en ellos al acurrucarse.',
     'М’які бортики оточують спальне місце з усіх боків. На них зручно покласти голову, коли кіт чи собака відпочиває, згорнувшись клубочком.'],
    ['Вшитое дно, цена за одну лежанку','Base cosida, precio por cama','Вшите дно, ціна за одну лежанку'],
    [sku('04',24.95,['Коричневая S','Marrón S','Коричнева S']),
     sku('02-m',32.95,['Коричневая M','Marrón M','Коричнева M']),
     sku('02',39.95,['Коричневая L - 80 см','Marrón L - 80 cm','Коричнева L - 80 см'],'8424478800504'),
     sku('03-s',24.95,['Зелёная S','Verde S','Зелена S']),
     sku('03-m',32.95,['Зелёная M','Verde M','Зелена M']),
     sku('03-l',39.95,['Зелёная L','Verde L','Зелена L'])]),
  family('arquivet','arquivet-bolsa-viaje-funcional-plegable','Arquivet','both',travel,size,
    ['Складная каркасная переноска Arquivet','Transportín plegable Arquivet Bolsa de Viaje Funcional','Складана каркасна переноска Arquivet'],
    ['Тканевая переноска с каркасом сохраняет форму во время поездки. Сетчатые окна можно прикрыть клапанами, а после поездки переноску сложить для хранения.',
     'El armazón mantiene la forma del transportín de tela durante el viaje. Puedes cubrir las ventanas de malla con las solapas y plegar el transportín al llegar a casa.',
     'Тканинна переноска з каркасом зберігає форму під час подорожі. Сітчасті вікна можна прикрити клапанами, а після поїздки скласти переноску для зберігання.'],
    ['Боковой карман для принадлежностей','Bolsillo lateral para accesorios','Бічна кишеня для приладдя'],
    [sku('06',86.95,dimensions('M - 70 × 52 × 52'),'8435117894075','33171'),
     sku('07',99.95,dimensions('L - 81,3 × 58,4 × 58,4'),'8435117894082','33172'),
     sku('08',114.95,dimensions('XL - 91,4 × 63,5 × 63,5'),'8435117894099','33173')]),
  family('nobleza','nobleza-yg8qe-bolso-negro-rejilla','Nobleza','both',travel,size,
    ['Сумка-переноска Nobleza YG8QE','Bolso de transporte Nobleza YG8QE','Сумка-переноска Nobleza YG8QE'],
    ['Чёрная сумка с округлым верхом и круглой металлической решёткой. Через решётку питомец может смотреть наружу, пока вы несёте сумку на плече.',
     'Bolso negro con la parte superior redondeada y una rejilla metálica circular. Tu mascota puede mirar por la rejilla mientras llevas el bolso al hombro.',
     'Чорна сумка із заокругленим верхом та круглою металевою решіткою. Крізь неї улюбленець може дивитися назовні, поки ви несете сумку на плечі.'],
    ['Плечевой ремень','Correa para el hombro','Плечовий ремінь'],
    [sku('09',39.95,dimensions('51 × 26 × 29'),'8719138209552','209552')]),
  family('mesh','mochila-transportin-negra-blanca-malla','','both',travel,'Цвет',
    ['Сетчатый рюкзак-переноска','Mochila de transporte con malla','Рюкзак-переноска із сіткою'],
    ['Сетчатые панели оставляют питомцу обзор по дороге. Длину лямок можно отрегулировать, а ключи убрать в боковой карман на молнии.',
     'Los paneles de malla permiten que tu mascota vea el entorno. Puedes ajustar los tirantes y guardar las llaves en el bolsillo lateral con cremallera.',
     'Крізь сітчасті панелі улюбленець бачить усе навколо. Довжину лямок можна відрегулювати, а ключі покласти в бічну кишеню на блискавці.'],
    ['Две регулируемые лямки','Dos tirantes ajustables','Дві регульовані лямки'],
    [sku('10',34.95,['Чёрно-белый','Blanco y negro','Чорно-білий'])]),
  family('yellow','mochila-transportin-crema-solapa-amarilla','','both',travel,'Цвет',
    ['Рюкзак-переноска с жёлтым клапаном','Mochila de transporte con solapa amarilla','Рюкзак-переноска з жовтим клапаном'],
    ['У светлого рюкзака жёлтый клапан поднимается вверх. В боковой карман на молнии можно убрать пакетики или небольшое лакомство.',
     'La solapa amarilla de esta mochila de color crema se levanta hacia arriba. El bolsillo lateral con cremallera permite llevar bolsas o algún premio.',
     'У світлого рюкзака жовтий клапан підіймається вгору. У бічну кишеню на блискавці можна покласти пакетики чи невеликі ласощі.'],
    ['Три вентиляционных отверстия','Tres orificios de ventilación','Три вентиляційні отвори'],
    [sku('11',29.95,['Кремовый с жёлтым','Crema y amarillo','Кремовий із жовтим'])]),
  family('kmt','kmtstyle-bolso-gris-asas-amarillas','KmtStyle','both',travel,'Цвет',
    ['Сумка-переноска KmtStyle','Bolso de transporte KmtStyle','Сумка-переноска KmtStyle'],
    ['Серую сумку с сетчатыми вставками можно нести за короткие жёлтые ручки или на плече. Если ремень мешает, его можно отстегнуть.',
     'Puedes llevar este bolso gris con paneles de malla por las asas cortas amarillas o al hombro. La bandolera se quita cuando no la necesitas.',
     'Сіру сумку із сітчастими вставками можна нести за короткі жовті ручки або на плечі. Якщо ремінь заважає, його можна відстебнути.'],
    ['Наружный карман','Bolsillo exterior','Зовнішня кишеня'],
    [sku('12',47.95,['Серый с жёлтым','Gris y amarillo','Сірий із жовтим'])]),
  family('water','angelpet-bebedero-portatil-botella','Angelpet','both',bowls,'Цвет',
    ['Дорожная поилка Angelpet','Bebedero portátil Angelpet','Дорожня поїлка Angelpet'],
    ['Бутылка и чашка соединены в одной поилке. На остановке можно напоить питомца из широкой чашки, а через прозрачные стенки видно, сколько воды осталось.',
     'La botella y el cuenco forman una sola pieza. En las paradas tu mascota puede beber del cuenco ancho y el depósito transparente permite ver cuánta agua queda.',
     'Пляшка й чаша поєднані в одній поїлці. На зупинці можна напоїти улюбленця з широкої чаші, а крізь прозорі стінки видно, скільки води залишилося.'],
    ['Овальная кнопка на корпусе','Botón ovalado en el cuerpo de la botella','Овальна кнопка на корпусі'],
    [sku('13',11.95,['Голубая','Azul claro','Блакитна'],'8435335650248','5024'),
     sku('14',11.95,['Мятная','Verde menta','М’ятна'])]),
  family('bamboo','cuenco-ceramica-soporte-bambu','','both',bowls,option,
    ['Миска на бамбуковой подставке','Cuenco de cerámica con soporte de bambú','Миска на бамбуковій підставці'],
    ['Керамическая миска стоит на двух перекрещенных планках из бамбука. Подставка немного приподнимает чашу над полом, а для мытья миску можно снять.',
     'El cuenco de cerámica descansa sobre dos piezas de bambú cruzadas. El soporte lo eleva ligeramente del suelo y puedes retirar el cuenco para lavarlo.',
     'Керамічна миска стоїть на двох перехрещених планках із бамбука. Підставка трохи піднімає чашу над підлогою, а для миття миску можна зняти.'],
    ['Одна миска с подставкой','Un cuenco con soporte','Одна миска з підставкою'],
    [sku('15',9.95,['Бирюзовая малая','Turquesa pequeño','Бірюзова мала'],'8435335648894','4889'),
     sku('16',12.95,['Бирюзовая большая','Turquesa grande','Бірюзова велика'],'8435335648917','4891'),
     sku('17',12.95,['Белая большая','Blanco grande','Біла велика'],'8435335648900','4890')]),
  family('nails','angelpet-tijeras-cortaunas-perros','Angelpet','dog',care,option,
    ['Когтерез-ножницы Angelpet для собак','Tijeras cortauñas Angelpet para perros','Кігтеріз-ножиці Angelpet для собак'],
    ['Компактные ножницы для подравнивания когтей у собаки. Выемка на лезвиях помогает расположить кончик когтя перед срезом.',
     'Tijeras compactas para recortar las uñas del perro. La muesca de las hojas ayuda a colocar la punta de la uña antes del corte.',
     'Компактні ножиці для підрівнювання кігтів собаки. Виїмка на лезах допомагає розташувати кінчик кігтя перед зрізом.'],
    ['Две модели с разными ручками','Dos modelos con mangos diferentes','Дві моделі з різними ручками'],
    [sku('18',2.95,['Сине-чёрный','Azul y negro','Синьо-чорний'],'8435335638864','3886'),
     sku('19',3.95,['Зелёный','Verde','Зелений'],'8435335647248','4724')]),
  family('oval','angelpet-cepillo-ovalado-doble-perros','Angelpet','dog',care,option,
    ['Овальная двусторонняя щётка Angelpet','Cepillo ovalado de doble cara Angelpet','Овальна двобічна щітка Angelpet'],
    ['У овальной щётки для собак две рабочие стороны. Металлические зубцы с закруглёнными кончиками разделяют пряди, а чёрная щетина приглаживает шерсть.',
     'El cepillo ovalado para perros tiene dos caras. Las púas metálicas de punta redondeada separan los mechones y las cerdas negras alisan el pelo.',
     'Овальна щітка для собак має дві робочі сторони. Металеві зубці із заокругленими кінчиками розділяють пасма, а чорна щетина пригладжує шерсть.'],
    ['Деревянная ручка','Mango de madera','Дерев’яна ручка'],
    [sku('20',4.49,['Овальная','Ovalado','Овальна'],'8435335624782','2478')]),
  family('rectangle','angelpet-cepillo-rectangular-doble-perros','Angelpet','dog',care,option,
    ['Прямоугольная двусторонняя щётка Angelpet','Cepillo rectangular de doble cara Angelpet','Прямокутна двобічна щітка Angelpet'],
    ['Широкой поперечной щёткой удобно расчёсывать спину и бока собаки. С одной стороны расположены зубцы на гибкой подушечке, с другой - густая щетина.',
     'El cabezal ancho en forma de T facilita el cepillado del lomo y los costados del perro. Una cara lleva púas sobre una base flexible y la otra tiene cerdas tupidas.',
     'Широкою поперечною щіткою зручно розчісувати спину й боки собаки. З одного боку розташовані зубці на гнучкій подушечці, з іншого - густа щетина.'],
    ['Деревянная ручка','Mango de madera','Дерев’яна ручка'],
    [sku('21',4.95,['Прямоугольная','Rectangular','Прямокутна'],'8435335619283','1928')]),
  family('diapers','pet-soft-panales-perros-12','Pet Soft','dog',care,size,
    ['Подгузники Pet Soft для собак, 12 шт','Pañales Pet Soft para perros, 12 unidades','Підгузки Pet Soft для собак, 12 штук'],
    ['Одноразовые подгузники для дома и поездок. Перед выбором размера измерьте обхват талии собаки и сверьте его с диапазоном на упаковке.',
     'Pañales desechables para casa y viajes. Antes de elegir la talla, mide la cintura de tu perro y compárala con el intervalo indicado en el envase.',
     'Одноразові підгузки для дому й подорожей. Перед вибором розміру виміряйте обхват талії собаки та звірте його з діапазоном на упаковці.'],
    ['Вес и обхват талии указаны для каждого размера','Peso y contorno de cintura por talla','Вага й обхват талії вказані для кожного розміру'],
    [sku('22',4.95,['XS - 2-4 кг, 22-40 см','XS - 2-4 kg, 22-40 cm','XS - 2-4 кг, 22-40 см']),
     sku('23',5.49,['S - 4-8 кг, 26-46 см','S - 4-8 kg, 26-46 cm','S - 4-8 кг, 26-46 см']),
     sku('24',6.49,['M - 6-11 кг, 30-50 см','M - 6-11 kg, 30-50 cm','M - 6-11 кг, 30-50 см'],'8435335636266')]),
  family('wraps','pet-soft-male-wraps-perros-12','Pet Soft','dog',care,size,
    ['Гигиенические пояса Pet Soft для кобелей, 12 шт','Bandas higiénicas Pet Soft para perros macho, 12 unidades','Гігієнічні пояси Pet Soft для кобелів, 12 штук'],
    ['Впитывающий пояс оборачивается вокруг живота кобеля и оставляет задние лапы свободными. Его удобно взять в гости, если собака метит в помещении.',
     'La banda absorbente rodea el abdomen del perro macho y deja libres las patas traseras. Resulta práctica durante las visitas si el perro marca dentro de casa.',
     'Поглинальний пояс охоплює живіт кобеля й залишає задні лапи вільними. Його зручно взяти в гості, якщо собака мітить у приміщенні.'],
    ['Одноразовые пояса Male Wraps','Bandas desechables Male Wraps','Одноразові пояси Male Wraps'],
    [sku('27',6.95,['XS','XS','XS']),sku('28',8.49,['M','M','M'])]),
  family('yommy','yommy-empapadores-60x90-pack-ahorro-46','Yommy','dog',care,size,
    ['Пелёнки Yommy Pack Ahorro, 40 + 6 шт','Empapadores Yommy Pack Ahorro, 40 + 6 unidades','Пелюшки Yommy Pack Ahorro, 40 + 6 штук'],
    ['Прямоугольную пелёнку можно постелить у двери или в манеже для щенка. В упаковке 46 пелёнок одного размера для регулярной замены.',
     'Puedes colocar el empapador rectangular junto a la puerta o en el parque del cachorro. El paquete contiene 46 empapadores del mismo tamaño para los cambios habituales.',
     'Прямокутну пелюшку можна постелити біля дверей або в манежі для цуценяти. В упаковці 46 пелюшок одного розміру для регулярної заміни.'],
    ['Для собак и щенков','Para perros y cachorros','Для собак і цуценят'],
    [sku('29',17.95,dimensions('60 × 90'))]),
  family('uniko','uniko-pile-pads-carbon-activo-60x60-50','Úniko','dog',care,size,
    ['Угольные пелёнки Úniko Pile Pads, 50 шт','Empapadores Úniko Pile Pads con carbón activo, 50 unidades','Вугільні пелюшки Úniko Pile Pads, 50 штук'],
    ['Квадратные впитывающие пелёнки с активированным углём для собак. Сторона квадрата составляет 60 см, поэтому место для пелёнки удобно отмерить заранее.',
     'Empapadores cuadrados con carbón activo para perros. Cada lado mide 60 cm, así que puedes medir de antemano el espacio que ocupará el empapador.',
     'Квадратні поглинальні пелюшки з активованим вугіллям для собак. Сторона квадрата становить 60 см, тож місце для пелюшки зручно відміряти заздалегідь.'],
    ['Серия Original Premium','Serie Original Premium','Серія Original Premium'],
    [sku('37',24.95,dimensions('L - 60 × 60'))])
];
export const decemberCopy = copy;
