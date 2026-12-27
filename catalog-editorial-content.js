import { dryFoodCopy } from './december-dry-food.js';
import { rewardEditorial } from './dog-reward-treats.js';
import { albetDogCareEditorial } from './albet-dog-care.js';
import { catalogEditorialRemaining } from './catalog-editorial-remaining.js';
// Product-specific facts checked against the European manufacturer pages.
// These URLs are editorial evidence, not customer-facing links or price sources.
import { catalogEditorialOwnat } from './catalog-editorial-ownat.js';
import { catalogEditorialCats } from './catalog-editorial-cats.js';
import { catalogEditorialDogs } from './catalog-editorial-dogs.js';
import { catalogEditorialRoyalCanin } from './catalog-editorial-royal-canin.js';
import { catalogEditorialLeonardo } from './catalog-editorial-leonardo.js';
import { catalogEditorialHeld } from './catalog-editorial-held.js';
import { catalogEditorialChuruDog } from './catalog-editorial-churu-dog.js';
import { catalogEditorialAcanaWet } from './catalog-editorial-acana-wet.js';
import { catalogEditorialChuruCat } from './catalog-editorial-churu-cat.js';
import { catalogEditorialNext } from './catalog-editorial-next.js';
import { catalogEditorialOpenAudit } from './catalog-editorial-open-audit.js';
import { catalogEditorialRoyalCaninNext } from './catalog-editorial-royal-canin-next.js';
import { catalogEditorialRoyalCaninWave3 } from './catalog-editorial-royal-canin-wave3.js';
import { catalogEditorialLeonardoWave4 } from './catalog-editorial-leonardo-wave4.js';
import { catalogEditorialLeonardoWave5 } from './catalog-editorial-leonardo-wave5.js';
import { catalogEditorialWave6 } from './catalog-editorial-wave6.js';
import { catalogEditorialWave7 } from './catalog-editorial-wave7.js';
import { catalogEditorialLeonardoCorrections } from './catalog-editorial-leonardo-corrections.js';
import { royalCaninLabradorEditorial } from './royal-canin-labrador-products.js';
import { royalCaninEnergy4300Editorial } from './royal-canin-energy-4300.js';

import { catalogEditorialGscWave } from './catalog-editorial-gsc-wave.js';

export const catalogEditorialContent = {
  ...catalogEditorialRemaining,
  ...catalogEditorialGscWave,
  ...catalogEditorialCats,
  ...catalogEditorialDogs,
  ...catalogEditorialRoyalCanin,
  ...catalogEditorialLeonardo,
  ...catalogEditorialHeld,
  ...catalogEditorialChuruDog,
  ...catalogEditorialAcanaWet,
  ...catalogEditorialChuruCat,
  ...catalogEditorialNext,
  ...catalogEditorialOpenAudit,
  ...catalogEditorialRoyalCaninNext,
  ...catalogEditorialRoyalCaninWave3,
  ...catalogEditorialLeonardoWave4,
  ...catalogEditorialLeonardoWave5,
  ...catalogEditorialWave6,
  ...catalogEditorialWave7,
  ...catalogEditorialLeonardoCorrections,
  ...catalogEditorialOwnat,
  ...royalCaninLabradorEditorial,
  ...dryFoodCopy, ...rewardEditorial, ...albetDogCareEditorial,
  ...royalCaninEnergy4300Editorial,
  'leonardo-poultry': {
    source: 'https://www.leonardo-catfood.com/leonardo-adult-gf-poultry-1.8-kg',
    description: 'LEONARDO Adult GF Poultry - беззерновой сухой корм для взрослых кошек. В составе 30% свежего мяса птицы, 22% белка птицы и 15% амаранта. Амарант - растение, семена которого в этой рецептуре используют вместо злаков.',
    details: ['Для взрослых кошек от 1 года', '30% свежего мяса птицы и 22% белка птицы', 'Амарант 15% вместо злаков']
  },
  'cmd-source-f025a9dbc9d479c7': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-adult.html',
    description: 'ACANA Adult Dog - сухой рацион для взрослых собак. В рецептуре сочетаются курица, индейка и хек; доля ингредиентов животного происхождения по данным производителя составляет 60%.',
    details: ['Для взрослых собак', 'Курица, индейка и хек', 'Без зерновых ингредиентов']
  },
  'cmd-source-39c2d5db76be47f7': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-adult-small.html',
    description: 'ACANA Adult Small Breed создан для взрослых собак мелких пород. Курица и хек дополнены тыквой, фруктами и овощами; гранулы рассчитаны на небольшую пасть.',
    details: ['Для взрослых собак мелких пород', 'Курица и хек', 'Мелкие гранулы']
  },
  'cmd-source-5d1bd37fc7a7c699': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-prairiepoultry.html',
    description: 'ACANA Classics Prairie Poultry - сухой корм с курицей, перловкой и овсом. Это зерновая рецептура: она отличается от беззерновых линеек ACANA и подойдёт тем, кто ищет корм с птицей и злаками.',
    details: ['Свежая курица и куриная мука', 'Содержит перловку и овёс', 'Линейка Classics']
  },
  'cmd-source-c26796839ace4c6e': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-cold-water-fish.html',
    description: 'ACANA Coldwater Fish построен на рыбных ингредиентах: форели, лососе и хеке. Производитель указывает 60% ингредиентов животного происхождения; в рецептуре нет зерновых компонентов.',
    details: ['Форель, лосось и хек', 'Без зерновых ингредиентов', 'Для собак разных пород и возрастов']
  },
  'cmd-source-3b6cbf7e0c31efab': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-red-meat.html',
    description: 'ACANA Red Meat сочетает говядину, свинину и ягнёнка с тыквой, овощами и фруктами. Это беззерновая рецептура с несколькими источниками животного белка.',
    details: ['Говядина, свинина и ягнёнок', 'Без зерновых ингредиентов', 'С тыквой и овощами']
  },
  'cmd-source-4c1d8462a78eb6de': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-pacifica.html',
    description: 'ACANA Pacifica - рыбная рецептура для собак с сельдью, скумбрией, камбалой, хеком и морским окунем. По данным производителя, 70% ингредиентов составляют продукты животного происхождения.',
    details: ['Сельдь, скумбрия, камбала, хек и морской окунь', 'Без зерновых ингредиентов', 'Для собак разных пород и возрастов']
  },
  'cmd-source-95203d59566cbe4d': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-ranchlands.html',
    description: 'ACANA Ranchlands сочетает говядину, ягнёнка и свинину с пресноводной рыбой. Рецептура содержит мясо и субпродукты, а также овощи и фрукты, без зерновых ингредиентов.',
    details: ['Говядина, ягнёнок, свинина и пресноводная рыба', '70% ингредиентов животного происхождения по данным производителя', 'Без зерновых ингредиентов']
  },
  'cmd-source-90d2d4b6858c08cd': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-wild-prairie.html',
    description: 'ACANA Wild Prairie - корм с курицей, индейкой, яйцами и пресноводной рыбой. В составе также есть овощи и фрукты; производитель указывает 70% ингредиентов животного происхождения.',
    details: ['Курица, индейка, яйца и пресноводная рыба', 'Без зерновых ингредиентов', 'Для собак разных пород и возрастов']
  },
  'cmd-source-67755e1e1068c6f6': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-light-fit.html',
    description: 'ACANA Light & Fit разработан для взрослых собак, которым нужен рацион с контролем массы тела. В составе есть курица, камбала и яйца; рецептура отличается от обычной Adult Dog направленностью на поддержание формы.',
    details: ['Для взрослых собак', 'Курица, камбала и яйца', 'Рацион для контроля массы тела']
  },
  'cmd-source-11acbc9ed4d69f1c': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-puppy-junior.html',
    description: 'ACANA Puppy предназначен для щенков. В рецептуре используются курица, индейка, яйца и камбала; состав разработан с учётом потребностей растущих собак.',
    details: ['Для щенков', 'Курица, индейка, яйца и камбала', 'Без зерновых ингредиентов']
  },
  'cmd-source-5902317db04f9f0e': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-singles-beef-new.html',
    description: 'ACANA Singles Beef with Pumpkin - беззерновой корм с говядиной как единственным источником животного белка. Тыква и батат дополняют мясную основу рецептуры.',
    details: ['Один источник животного белка - говядина', 'С тыквой и бататом', 'Без зерновых ингредиентов']
  },
  'cmd-source-3e01ebf957337e76': {
    source: 'https://emea.acana.com/en/dogs/dog-food/eu-aca-singles-duck-new.html',
    description: 'ACANA Singles Free-Run Duck - рацион с уткой и грушей. В рецептуре используются мясо и субпродукты утки; производитель указывает 50% ингредиентов из утки.',
    details: ['Утка как единственный источник животного белка', 'С грушей', 'Без зерновых ингредиентов']
  },
  'cmd-source-694e05cdc1b2582c': {
    source: 'https://inabafoods-europe.com/product/salmon-churu-20p-salmon-chicken-variety/',
    description: 'Churu Variedades Salmón y Pollo - кремовое лакомство для кошек с двумя рецептами: лосось и лосось с курицей. Можно выбрать короб из 20 тюбиков по 14 г или отдельный тюбик нужного вкуса.',
    details: ['Два рецепта: лосось и лосось с курицей', 'Короб 20 × 14 г или отдельный тюбик 14 г', 'Кремовая текстура']
  },
  'cmd-source-6d56f8fb416a81c4': {
    source: 'https://emea.orijenpetfoods.com/en/eu-ori-ns-ori-regionalred.html',
    description: 'ORIJEN Regional Red для собак сочетает говядину, дикого кабана, бизона, ягнёнка и свинину. Производитель указывает 85% ингредиентов животного происхождения; зерновые компоненты в рецептуру не добавлены.',
    details: ['Говядина, дикий кабан, бизон, ягнёнок и свинина', '85% ингредиентов животного происхождения по данным производителя', 'Без зерновых ингредиентов']
  }
};
