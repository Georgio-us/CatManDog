const items = [
  {
    id: 'dog-true-origins-wild-lamb-salmon-100g', brand: 'True Origins', supplierCode: 'TRW41616',
    source: 'https://www.kiwoko.com/perros/comida-para-perros/snacks-y-huesos-para-perros/true-origins-tiras-wild-adult-cordero-con-salmon-para-perros/TRW41616_M.html', supplier: 'Kiwoko', label: '100 г',
    name: 'True Origins Wild Lamb with Salmon', tag: 'Ягнёнок с лососем',
    en: ["True Origins Wild - Lamb Strips with Salmon", "Lamb with salmon"],
    es: ['True Origins Wild - tiras de cordero con salmón', 'Cordero con salmón'],
    uk: ['True Origins Wild - смужки з ягням і лососем', 'Ягня з лососем'],
    description: 'Мясные полоски True Origins Wild для взрослых собак. Помимо ягнёнка и лосося, в составе есть курица и индейка. Полоску можно разделить на небольшие кусочки для поощрения на прогулке.',
    details: ['Для взрослых собак', '60% курицы и индейки', '30% ягнёнка и лосося', 'Без злаков'],
    esDescription: 'Las tiras de True Origins Wild para perros adultos combinan cordero y salmón con pollo y pavo. Puedes partir una tira en trozos pequeños para premiar a tu perro durante el paseo.',
    esDetails: ['Para perros adultos', '60% de pollo y pavo', '30% de cordero y salmón', 'Sin cereales'],
    ukDescription: 'М’ясні смужки True Origins Wild для дорослих собак. Крім ягняти й лосося, у складі є курка та індичка. Смужку можна розділити на невеликі шматочки для заохочення на прогулянці.',
    ukDetails: ['Для дорослих собак', '60% курки та індички', '30% ягняти й лосося', 'Без злаків']
  },
  {
    id: 'rc-training-treats-110g', brand: 'Royal Canin', supplierCode: 'R4718181',
    source: 'https://www.royalcanin.com/es/dogs/products/retail-products/training-treats-8061', supplier: 'Royal Canin', label: '110 г',
    name: 'Royal Canin Training Treats', tag: 'Для дрессировки',
    en: ["Royal Canin Training Treats", "For training"],
    es: ['Royal Canin Training Treats - premios de entrenamiento', 'Para el entrenamiento'],
    uk: ['Royal Canin Training Treats - ласощі для тренувань', 'Для тренувань'],
    description: 'Royal Canin Training Treats - небольшие жевательные лакомства для собак с 6 месяцев. В одном кусочке 2,9 ккал, поэтому удобно отсчитывать порцию на занятие и учитывать её в дневном рационе.',
    details: ['С 6 месяцев', '2,9 ккал в одном кусочке', 'DHA и витамины C и E'],
    esDescription: 'Royal Canin Training Treats son premios masticables para perros a partir de los 6 meses. Cada pieza aporta 2,9 kcal, lo que facilita calcular la cantidad de premios para cada sesión y ajustar la ración diaria.',
    esDetails: ['A partir de 6 meses', '2,9 kcal por unidad', 'DHA y vitaminas C y E'],
    ukDescription: 'Royal Canin Training Treats - невеликі жувальні ласощі для собак від 6 місяців. Один шматочок містить 2,9 ккал, тож порцію для заняття легко врахувати в денному раціоні.',
    ukDetails: ['Від 6 місяців', '2,9 ккал в одному шматочку', 'DHA та вітаміни C і E']
  }
];

export const rewardProducts = items.map(({id, brand, name, tag, label, description, details, source, supplier, supplierCode}) => {
  const image = {src: '/media/dog/' + id.replace(/^dog-/, '').replace(/^rc-/, 'royal-canin-') + '-studio-v1.webp',
    alt: name, generated: true, presentation: 'editorial'};
  return {id, brand, name, tag, description, details, image, category: 'Лакомства', pet: 'dog',
    isReal: true, isNew: true, optionLabel: 'Фасовка', sizes: [label], defaultVariantId: id,
    supplier: {name: supplier, sku: supplierCode, url: source}, productSource: {name: supplier, url: source},
    variants: [{id, label, sizes: [label], supplierCode, image, description, details, price: 3.99,
      retailPrice: {amount: 3.99, currency:'EUR', status:'confirmed', sourceName:'Решение владельца',
        checkedAt:'2026-12-22', shippingIncluded:false, taxIncluded:true},
      priceStatus:'confirmed', saleStatus:'available', availabilityStatus:'source_on_demand'}]};
});
export const rewardNames = items.flatMap(({name, tag, es, uk}) =>
  [[name,[es[0],uk[0]]],[tag,[es[1],uk[1]]]]);
export const rewardEditorial = Object.fromEntries(items.map(({id, source, description, details,
  esDescription, esDetails, ukDescription, ukDetails}) =>
  [id,{source, description, details, esDescription, esDetails, ukDescription, ukDetails}]));
