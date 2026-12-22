import { rewardNames } from '../dog-reward-treats.js';
import { albetDogCareNames } from '../albet-dog-care.js';
import { gscWaveProductNames } from '../catalog-editorial-gsc-wave.js';
import { catalogEditorialContent } from '../catalog-editorial-content.js?v=rc-energy-4300-20261210';
import { royalCaninLabradorTranslations } from '../royal-canin-labrador-products.js';
import { royalCaninEnergy4300Names } from '../royal-canin-energy-4300.js';
import { catalogEditorialOpenAudit } from '../catalog-editorial-open-audit.js';
import { catalogEditorialRoyalCaninNext } from '../catalog-editorial-royal-canin-next.js';
import { catalogEditorialRoyalCaninWave3 } from '../catalog-editorial-royal-canin-wave3.js';
import { catalogEditorialLeonardoWave4 } from '../catalog-editorial-leonardo-wave4.js';
import { catalogEditorialLeonardoWave5 } from '../catalog-editorial-leonardo-wave5.js';
import { catalogEditorialWave6 } from '../catalog-editorial-wave6.js';
import { catalogEditorialWave7 } from '../catalog-editorial-wave7.js';
import { catalogEditorialLeonardoCorrections } from '../catalog-editorial-leonardo-corrections.js';
import { catalogEditorialNextNames } from '../catalog-editorial-next.js';

// Translations of verified catalog copy. Match the server's exact source text so
// hydrated product and variant descriptions cannot fall back to Russian.
const descriptionByProduct = {
  'leonardo-poultry': [
    'LEONARDO Adult GF Poultry es un pienso sin cereales para gatos adultos. Contiene un 30 % de carne fresca de ave, un 22 % de proteína de ave y un 15 % de amaranto. En esta receta se usan las semillas de amaranto en lugar de cereales.',
    'LEONARDO Adult GF Poultry - беззерновий сухий корм для дорослих котів. Містить 30 % свіжого м’яса птиці, 22 % білка птиці та 15 % амаранту. Насіння амаранту в цій рецептурі використовують замість злаків.'
  ],
  'cmd-source-f025a9dbc9d479c7': [
    'ACANA Adult Dog es un pienso para perros adultos con pollo, pavo y merluza. Según el fabricante, el 60 % de sus ingredientes es de origen animal.',
    'ACANA Adult Dog - сухий раціон для дорослих собак із куркою, індичкою та хеком. За даними виробника, 60 % інгредієнтів мають тваринне походження.'
  ],
  'cmd-source-39c2d5db76be47f7': [
    'ACANA Adult Small Breed está pensado para perros adultos de razas pequeñas. Combina pollo y merluza con calabaza, fruta y verdura; sus croquetas son pequeñas.',
    'ACANA Adult Small Breed створено для дорослих собак малих порід. У рецептурі є курка, хек, гарбуз, фрукти й овочі; гранули невеликого розміру.'
  ],
  'cmd-source-5d1bd37fc7a7c699': [
    'ACANA Classics Prairie Poultry combina pollo, cebada perlada y avena. Es una receta con cereales, distinta de las gamas sin cereales de ACANA.',
    'ACANA Classics Prairie Poultry поєднує курку, перловку та овес. Це рецептура зі злаками, на відміну від беззернових лінійок ACANA.'
  ],
  'cmd-source-c26796839ace4c6e': [
    'ACANA Coldwater Fish contiene trucha, salmón y merluza. Según el fabricante, el 60 % de sus ingredientes es de origen animal y no contiene cereales.',
    'ACANA Coldwater Fish містить форель, лосося та хека. За даними виробника, 60 % інгредієнтів мають тваринне походження; злаків у рецептурі немає.'
  ],
  'cmd-source-3b6cbf7e0c31efab': [
    'ACANA Red Meat combina ternera, cerdo y cordero con calabaza, verduras y frutas. Es una receta sin cereales con varias fuentes de proteína animal.',
    'ACANA Red Meat поєднує яловичину, свинину та ягня з гарбузом, овочами й фруктами. Це беззернова рецептура з кількома джерелами тваринного білка.'
  ],
  'cmd-source-4c1d8462a78eb6de': [
    'ACANA Pacifica es una receta de pescado con arenque, caballa, platija, merluza y gallineta. Según el fabricante, el 70 % de sus ingredientes es de origen animal.',
    'ACANA Pacifica - рибна рецептура з оселедцем, скумбрією, камбалою, хеком і морським окунем. За даними виробника, 70 % інгредієнтів мають тваринне походження.'
  ],
  'cmd-source-95203d59566cbe4d': [
    'ACANA Ranchlands combina ternera, cordero y cerdo con pescado de agua dulce. Incluye carne, vísceras, verduras y frutas, sin cereales.',
    'ACANA Ranchlands поєднує яловичину, ягня, свинину та прісноводну рибу. Рецептура містить м’ясо, субпродукти, овочі й фрукти без зернових інгредієнтів.'
  ],
  'cmd-source-90d2d4b6858c08cd': [
    'ACANA Wild Prairie contiene pollo, pavo, huevos y pescado de agua dulce, además de verduras y frutas. Según el fabricante, el 70 % de sus ingredientes es de origen animal.',
    'ACANA Wild Prairie містить курку, індичку, яйця та прісноводну рибу, а також овочі й фрукти. За даними виробника, 70 % інгредієнтів мають тваринне походження.'
  ],
  'cmd-source-67755e1e1068c6f6': [
    'ACANA Light & Fit está pensado para perros adultos que necesitan controlar su peso. Contiene pollo, platija y huevos y se distingue de Adult Dog por su enfoque en el mantenimiento de la forma.',
    'ACANA Light & Fit розроблено для дорослих собак, яким потрібен контроль маси тіла. У складі є курка, камбала та яйця; цим раціон відрізняється від звичайного Adult Dog.'
  ],
  'cmd-source-11acbc9ed4d69f1c': [
    'ACANA Puppy está formulado para cachorros. Contiene pollo, pavo, huevos y platija; la receta tiene en cuenta las necesidades de los perros en crecimiento.',
    'ACANA Puppy призначено для цуценят. Рецептура містить курку, індичку, яйця та камбалу й враховує потреби собак у період росту.'
  ],
  'cmd-source-5902317db04f9f0e': [
    'ACANA Singles Beef with Pumpkin es un pienso sin cereales con ternera como única fuente de proteína animal. La calabaza y el boniato completan la receta.',
    'ACANA Singles Beef with Pumpkin - беззерновий корм із яловичиною як єдиним джерелом тваринного білка. Гарбуз і батат доповнюють м’ясну основу.'
  ],
  'cmd-source-3e01ebf957337e76': [
    'ACANA Singles Free-Run Duck combina pato y pera. Incluye carne y vísceras de pato; según el fabricante, el 50 % de los ingredientes procede del pato.',
    'ACANA Singles Free-Run Duck поєднує качку та грушу. У рецептурі є м’ясо й субпродукти качки; за даними виробника, з качки походять 50 % інгредієнтів.'
  ],
  'cmd-source-694e05cdc1b2582c': [
    'Churu Variedades Salmón y Pollo es un premio cremoso para gatos con dos recetas: salmón y salmón con pollo. Puedes elegir la caja de 20 tubos de 14 g o un tubo individual del sabor que prefieras.',
    'Churu Variedades Salmón y Pollo - кремові ласощі для котів із двома рецептами: лосось і лосось із куркою. Можна вибрати коробку з 20 тюбиків по 14 г або окремий тюбик потрібного смаку.'
  ],
  'cmd-source-6d56f8fb416a81c4': [
    'ORIJEN Regional Red para perros combina ternera, jabalí, bisonte, cordero y cerdo. Según el fabricante, el 85 % de sus ingredientes es de origen animal y la receta no contiene cereales.',
    'ORIJEN Regional Red для собак поєднує яловичину, дикого кабана, бізона, ягня та свинину. За даними виробника, 85 % інгредієнтів мають тваринне походження; злаків у рецептурі немає.'
  ]
};

const detailCopy = {
  'Для взрослых кошек от 1 года': ['Para gatos adultos a partir de un año', 'Для дорослих котів віком від 1 року'],
  '30% свежего мяса птицы и 22% белка птицы': ['30 % de carne fresca de ave y 22 % de proteína de ave', '30 % свіжого м’яса птиці та 22 % білка птиці'],
  'Амарант 15% вместо злаков': ['15 % de amaranto en lugar de cereales', '15 % амаранту замість злаків'],
  'Для взрослых собак': ['Para perros adultos', 'Для дорослих собак'],
  'Курица, индейка и хек': ['Pollo, pavo y merluza', 'Курка, індичка та хек'],
  'Без зерновых ингредиентов': ['Sin ingredientes de cereales', 'Без зернових інгредієнтів'],
  'Для взрослых собак мелких пород': ['Para perros adultos de razas pequeñas', 'Для дорослих собак малих порід'],
  'Курица и хек': ['Pollo y merluza', 'Курка та хек'],
  'Мелкие гранулы': ['Croquetas pequeñas', 'Невеликі гранули'],
  'Свежая курица и куриная мука': ['Pollo fresco y harina de pollo', 'Свіжа курка та куряче борошно'],
  'Содержит перловку и овёс': ['Contiene cebada perlada y avena', 'Містить перловку та овес'],
  'Линейка Classics': ['Gama Classics', 'Лінійка Classics'],
  'Форель, лосось и хек': ['Trucha, salmón y merluza', 'Форель, лосось та хек'],
  'Для собак разных пород и возрастов': ['Para perros de distintas razas y edades', 'Для собак різних порід і віку'],
  'Говядина, свинина и ягнёнок': ['Ternera, cerdo y cordero', 'Яловичина, свинина та ягня'],
  'С тыквой и овощами': ['Con calabaza y verduras', 'З гарбузом та овочами'],
  'Сельдь, скумбрия, камбала, хек и морской окунь': ['Arenque, caballa, platija, merluza y gallineta', 'Оселедець, скумбрія, камбала, хек і морський окунь'],
  'Говядина, ягнёнок, свинина и пресноводная рыба': ['Ternera, cordero, cerdo y pescado de agua dulce', 'Яловичина, ягня, свинина та прісноводна риба'],
  '70% ингредиентов животного происхождения по данным производителя': ['70 % de ingredientes de origen animal según el fabricante', '70 % інгредієнтів тваринного походження за даними виробника'],
  'Курица, индейка, яйца и пресноводная рыба': ['Pollo, pavo, huevos y pescado de agua dulce', 'Курка, індичка, яйця та прісноводна риба'],
  'Курица, камбала и яйца': ['Pollo, platija y huevos', 'Курка, камбала та яйця'],
  'Рацион для контроля массы тела': ['Receta para controlar el peso', 'Раціон для контролю маси тіла'],
  'Для щенков': ['Para cachorros', 'Для цуценят'],
  'Курица, индейка, яйца и камбала': ['Pollo, pavo, huevos y platija', 'Курка, індичка, яйця та камбала'],
  'Один источник животного белка - говядина': ['Una fuente de proteína animal: ternera', 'Одне джерело тваринного білка - яловичина'],
  'С тыквой и бататом': ['Con calabaza y boniato', 'З гарбузом і бататом'],
  'Утка как единственный источник животного белка': ['Pato como única fuente de proteína animal', 'Качка як єдине джерело тваринного білка'],
  'С грушей': ['Con pera', 'З грушею'],
  'Ассорти вкусов лосося и курицы': ['Surtido de sabores a salmón y pollo', 'Асорті зі смаками лосося та курки'],
  '20 тюбиков по 14 г': ['20 tubos de 14 g', '20 тюбиків по 14 г'],
  'Два рецепта: лосось и лосось с курицей': ['Dos recetas: salmón y salmón con pollo', 'Два рецепти: лосось і лосось із куркою'],
  'Короб 20 × 14 г или отдельный тюбик 14 г': ['Caja de 20 × 14 g o un tubo individual de 14 g', 'Коробка 20 × 14 г або окремий тюбик 14 г'],
  'Кремовая текстура': ['Textura cremosa', 'Кремова текстура'],
  'Говядина, дикий кабан, бизон, ягнёнок и свинина': ['Ternera, jabalí, bisonte, cordero y cerdo', 'Яловичина, дикий кабан, бізон, ягня та свинина'],
  '85% ингредиентов животного происхождения по данным производителя': ['85 % de ingredientes de origen animal según el fabricante', '85 % інгредієнтів тваринного походження за даними виробника']
};

const pairs = [
  ['Royal Canin Instinctive - желе', ['Royal Canin Instinctive en gelatina', 'Royal Canin Instinctive у желе']],
  ['Royal Canin Instinctive - паштет', ['Royal Canin Instinctive - paté', 'Royal Canin Instinctive - паштет']],
  ['Royal Canin Hair & Skin - желе', ['Royal Canin Hair & Skin Care en gelatina', 'Royal Canin Hair & Skin Care у желе']],
  ['Royal Canin Kitten Sterilised - желе', ['Royal Canin Kitten Sterilised en gelatina', 'Royal Canin Kitten Sterilised у желе']],
  ['Royal Canin Maine Coon Adult - соус', ['Royal Canin Maine Coon Adult en salsa', 'Royal Canin Maine Coon Adult у соусі']],
  ['Royal Canin Appetite Control Care - желе', ['Royal Canin Appetite Control Care en gelatina', 'Royal Canin Appetite Control Care у желе']],
  ['Royal Canin British Shorthair Adult - соус', ['Royal Canin British Shorthair Adult en salsa', 'Royal Canin British Shorthair Adult у соусі']],
  ['Royal Canin Sterilised - паштет', ['Royal Canin Sterilised - paté', 'Royal Canin Sterilised - паштет']],
  ['Royal Canin Persian Adult - паштет', ['Royal Canin Persian Adult - paté', 'Royal Canin Persian Adult - паштет']],
  ['Royal Canin Ageing 11+ - соус', ['Royal Canin Ageing 11+ en salsa', 'Royal Canin Ageing 11+ у соусі']],
  ['Royal Canin Digestive Care - соус', ['Royal Canin Digestive Care en salsa', 'Royal Canin Digestive Care у соусі']],
  ['Royal Canin Hair & Skin - соус', ['Royal Canin Hair & Skin Care en salsa', 'Royal Canin Hair & Skin Care у соусі']],
  ['Royal Canin Hairball Care - соус', ['Royal Canin Hairball Care en salsa', 'Royal Canin Hairball Care у соусі']],
  ['Royal Canin Indoor Sterilised - желе', ['Royal Canin Indoor Sterilised en gelatina', 'Royal Canin Indoor Sterilised у желе']],
  ['Royal Canin Indoor Sterilised - соус', ['Royal Canin Indoor Sterilised en salsa', 'Royal Canin Indoor Sterilised у соусі']],
  ['Royal Canin Kitten - желе', ['Royal Canin Kitten - en gelatina', 'Royal Canin Kitten - у желе']],
  ['Royal Canin Kitten в желе 85 г', ['Royal Canin Kitten en gelatina 85 g', 'Royal Canin Kitten у желе 85 г']],
  ['Для взрослых сфинксов', ['Para gatos Sphynx adultos', 'Для дорослих сфінксів']],
  ['Для котят', ['Para gatitos', 'Для кошенят']],
  ['Royal Canin Sphynx Adult - полнорационный сухой корм для сфинксов старше 12 месяцев. У породы повышенная потребность в энергии для поддержания температуры тела, поэтому рецептура содержит 23 % жира. Треугольные гранулы адаптированы к челюсти сфинкса, а жирные кислоты омега-3 и омега-6 помогают поддерживать состояние кожи.', [
    'Royal Canin Sphynx Adult es un pienso completo para gatos Sphynx mayores de 12 meses. Esta raza necesita más energía para mantener su temperatura corporal, por lo que la receta contiene un 23 % de grasa. Las croquetas triangulares se adaptan a su mandíbula y los ácidos grasos omega-3 y omega-6 ayudan a mantener la salud de la piel.',
    'Royal Canin Sphynx Adult - повнораціонний сухий корм для сфінксів віком понад 12 місяців. Цій породі потрібно більше енергії для підтримання температури тіла, тому рецептура містить 23 % жиру. Трикутні гранули адаптовані до щелепи сфінкса, а жирні кислоти омега-3 та омега-6 допомагають підтримувати стан шкіри.'
  ]],
  ['Для сфинксов старше 12 месяцев', ['Para gatos Sphynx mayores de 12 meses', 'Для сфінксів віком понад 12 місяців']],
  ['Гранулы адаптированы к форме челюсти', ['Croquetas adaptadas a la forma de la mandíbula', 'Гранули адаптовані до форми щелепи']],
  ['Высокая энергетическая ценность', ['Alto aporte energético', 'Висока енергетична цінність']],
  ['Royal Canin Kitten в желе - полнорационный влажный корм для котят от 4 до 12 месяцев. Размер и текстура кусочков подходят растущим котятам. В рецептуре есть витамины C и E, DHA, пребиотики MOS и легкоусвояемые белки; корм можно сочетать с сухим рационом Royal Canin Kitten.', [
    'Royal Canin Kitten en gelatina es un alimento húmedo completo para gatitos de 4 a 12 meses. El tamaño y la textura de los trocitos se adaptan a los gatitos en crecimiento. La receta contiene vitaminas C y E, DHA, prebióticos MOS y proteínas de alta digestibilidad; puede combinarse con el pienso Royal Canin Kitten.',
    'Royal Canin Kitten у желе - повнораціонний вологий корм для кошенят віком від 4 до 12 місяців. Розмір і текстура шматочків підходять кошенятам у період росту. Рецептура містить вітаміни C та E, DHA, пребіотики MOS і легкозасвоювані білки; корм можна поєднувати із сухим раціоном Royal Canin Kitten.'
  ]],
  ['Для котят от 4 до 12 месяцев', ['Para gatitos de 4 a 12 meses', 'Для кошенят віком від 4 до 12 місяців']],
  ['Кусочки в желе', ['Trocitos en gelatina', 'Шматочки в желе']],
  ['Один пауч 85 г', ['Un sobre de 85 g', 'Один пауч 85 г']],
  ["Catit Creamy - ассорти - 15 × 10 г", ["Catit Creamy - surtido - 15 × 10 g", "Catit Creamy - асорті - 15 × 10 г"]],
  ["Vitakraft Liquid Snack - курица с таурином - 6 × 15 г", ["Vitakraft Liquid Snack - pollo y taurina - 6 × 15 g", "Vitakraft Liquid Snack - курка з таурином - 6 × 15 г"]],
  ["Pro Plan Skin & Coat+ - лососевое масло - 150 мл", ["Pro Plan Skin & Coat+ - aceite de salmón - 150 ml", "Pro Plan Skin & Coat+ - лососева олія - 150 мл"]],
  ["Vitakraft Cat Yums - курица - 40 г", ["Vitakraft Cat Yums - pollo - 40 g", "Vitakraft Cat Yums - курка - 40 г"]],
  ["Beaphar - лососевое масло - 425 мл", ["Beaphar - aceite de salmón - 425 ml", "Beaphar - лососева олія - 425 мл"]],
  ["Pro Plan FortiFlora - пробиотик - 30 × 1 г", ["Pro Plan FortiFlora - probiótico felino - 30 × 1 g", "Pro Plan FortiFlora - пробіотик для котів - 30 × 1 г"]],
  ["PlaqueOff - порошок для ухода за зубами - 60 г", ["PlaqueOff - polvo para el cuidado dental - 60 g", "PlaqueOff - порошок для догляду за зубами - 60 г"]],
  ["Dentalife - дентальные снеки с курицей - 40 г", ["DentaLife - premios dentales con pollo - 40 g", "DentaLife - дентальні ласощі з куркою - 40 г"]],
  ["GimCat - трава в лотке - Лоток для выращивания травы", ["GimCat - bandeja de hierba para gatos", "GimCat - лоток для вирощування котячої трави"]],
  ["Beaphar - зубной гель - 100 г", ["Beaphar - gel dental - 100 g", "Beaphar - зубний гель - 100 г"]],
  ["Лоток для выращивания травы", ["Bandeja para cultivar hierba", "Лоток для вирощування трави"]],
  ["1 сова, цвет ассорти", ["1 búho, color surtido", "1 сова, колір в асортименті"]],
  ["2 фильтра", ["2 filtros", "2 фільтри"]],
  ...Object.entries(catalogEditorialNextNames),
  ...Object.entries(gscWaveProductNames),
  ...royalCaninLabradorTranslations,
  ...rewardNames, ...albetDogCareNames,
  ...royalCaninEnergy4300Names,
  ...Object.values(catalogEditorialContent).filter(copy => copy.esDescription && copy.ukDescription).flatMap(copy => [
    [copy.description, [copy.esDescription, copy.ukDescription]],
    ...copy.details.map((detail, index) => [detail, [copy.esDetails[index], copy.ukDetails[index]]])
  ]),
  ...Object.values(catalogEditorialOpenAudit).map(copy => [copy.previousDescription,
    [copy.esDescription, copy.ukDescription]]),
  ...Object.values(catalogEditorialRoyalCaninNext).map(copy => [copy.previousDescription,
    [copy.esDescription, copy.ukDescription]]),
  ...Object.values(catalogEditorialRoyalCaninWave3).map(copy => [copy.previousDescription,
    [copy.esDescription, copy.ukDescription]]),
  ...Object.values(catalogEditorialLeonardoWave4).map(copy => [copy.previousDescription,
    [copy.esDescription, copy.ukDescription]]),
  ...Object.values(catalogEditorialLeonardoWave5).map(copy => [copy.previousDescription,
    [copy.esDescription, copy.ukDescription]]),
  ...Object.values(catalogEditorialLeonardoWave5).filter(copy => copy.name).map(copy => [copy.name,
    [copy.esName, copy.ukName]]),
  ...Object.values(catalogEditorialWave6).map(copy => [copy.previousDescription,
    [copy.esDescription, copy.ukDescription]]),
  ...Object.values(catalogEditorialWave6).map(copy => [copy.name || copy.previousName,
    [copy.esName, copy.ukName]]),
  ...Object.values(catalogEditorialWave7).map(copy => [copy.previousDescription,
    [copy.esDescription, copy.ukDescription]]),
  ...Object.values(catalogEditorialWave7).map(copy => [copy.previousName,
    [copy.esName, copy.ukName]]),
  ...Object.values(catalogEditorialLeonardoCorrections).map(copy => [copy.name,
    [copy.esName, copy.ukName]]),
  ...Object.entries(descriptionByProduct).map(([id, values]) => [catalogEditorialContent[id].description, values]),
  ...Object.entries(detailCopy),
  ['Беззерновой сухой корм с птицей для взрослых кошек Амарант заменяет злаки в повседневной рецептуре', [
    'Pienso seco sin cereales con ave para gatos adultos. Contiene un 30 % de carne fresca de ave, un 22 % de proteína de ave y un 15 % de amaranto, una semilla que sustituye a los cereales.',
    'Беззерновий сухий корм із птицею для дорослих котів. Містить 30 % свіжого м’яса птиці, 22 % білка птиці та 15 % амаранту - насіння, яке в цій рецептурі замінює злаки.'
  ]]
];

export const editorialEs = Object.fromEntries(pairs.map(([source, [es]]) => [source, es]));
export const editorialUk = Object.fromEntries(pairs.map(([source, [, uk]]) => [source, uk]));
