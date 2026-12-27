const maxi = 'rc-maxi-puppy';
const gastro = 'advance-gastro-sensitive-1500g';

export const dryFoodCopy = {
  [maxi]: {
    source: 'https://www.royalcanin.com/es/dogs/products/retail-products/maxi-puppy-3006',
    description: 'Размер Maxi подбирают по будущему весу собаки. Этот сухой корм подходит щенкам, которые во взрослом возрасте будут весить от 26 до 44 кг. Суточную порцию выбирайте по возрасту щенка и ожидаемому весу взрослой собаки.',
    details: ['От 2 до 15 месяцев', 'Для щенков крупных пород', 'Содержит DHA'],
    esDescription: 'Para elegir Maxi, fíjate en el peso que tendrá tu perro de adulto. Este pienso es para cachorros que alcanzarán entre 26 y 44 kg. Ajusta la ración diaria según la edad actual y el peso adulto previsto.',
    esDetails: ['De 2 a 15 meses', 'Para cachorros de razas grandes', 'Con DHA'],
    ukDescription: 'Розмір Maxi підбирають за майбутньою вагою собаки. Цей сухий корм підходить цуценятам, які у дорослому віці важитимуть від 26 до 44 кг. Добову порцію визначайте за віком цуценяти та очікуваною вагою дорослого собаки.',
    ukDetails: ['Від 2 до 15 місяців', 'Для цуценят великих порід', 'Містить DHA']
  },
  [gastro]: {
    source: 'https://www.advance-affinity.com/es/es/gato/comida-gato/veterinary-diets-gastroenteric-sensitive-1000531.html',
    description: 'Полнорационный диетический сухой корм для кошек с чувствительным пищеварением. В составе рис, белок индейки и горох. Перед переходом на этот рацион проконсультируйтесь с ветеринарным врачом.',
    details: ['Для взрослых кошек и котят от 8 недель', 'Рис 34%', 'Дегидратированный белок индейки 16%'],
    esDescription: 'Pienso dietético completo para gatos con sensibilidad digestiva. La receta incluye arroz, proteína de pavo y guisantes. Consulta con tu veterinario antes de introducir esta dieta.',
    esDetails: ['Para gatos adultos y gatitos a partir de 8 semanas', '34% de arroz', '16% de proteína deshidratada de pavo'],
    ukDescription: 'Повнораціонний дієтичний сухий корм для котів із чутливим травленням. У складі рис, білок індички та горох. Перед переходом на цей раціон проконсультуйтеся з ветеринарним лікарем.',
    ukDetails: ['Для дорослих котів і кошенят від 8 тижнів', 'Рис 34%', 'Дегідратований білок індички 16%']
  }
};

function family(id, pet, brand, name, packs) {
  const { source, description, details } = dryFoodCopy[id];
  const image = { src: '/media/' + pet + '/' + id + '.webp', alt: name, generated: true, presentation: 'editorial' };
  const base = { name, brand, category: 'Корм', foodType: 'dry', pet, tag: name, image, isReal: true,
    optionLabel: 'Фасовка', productSource: { name: brand, url: source }, description, details };
  const variants = packs.map(([kg, supplierCode, ean, price]) => {
    const label = String(kg).replace('.', ',') + ' кг';
    return { ...base, id: packs.length === 1 ? id : id + '-' + kg + 'kg',
      label, weight: label, packageWeightKg: kg, sizes: [label], supplierCode, ean,
      supplier: { name: pet === 'cat' ? 'Miscota' : 'Royal Canin', sku: supplierCode,
        url: pet === 'cat' ? 'https://www.miscota.es/gatos/advance/pr-521089' : source },
      price, priceStatus: 'confirmed', availabilityStatus: 'source_on_demand', saleStatus: 'available',
      retailPrice: { amount: price, currency: 'EUR', status: 'confirmed', sourceName: 'Решение владельца',
        checkedAt: '2026-12-27', taxIncluded: true, shippingIncluded: false } };
  });
  return { ...base, id, variants, defaultVariantId: variants[0].id, sizes: variants.map(v => v.label),
    weight: variants.length === 1 ? variants[0].label : '1 - 15 кг', price: variants[0].price, priceStatus: 'confirmed' };
}

export const decemberDryFood = [
  family(maxi, 'dog', 'Royal Canin', 'Royal Canin Maxi Puppy', [
    [1, '3006002', '3182550402460', 8.99], [4, '3006403', '3182550402149', 33.99],
    [10, '3006602', '3182550778305', 69.99], [15, '3006803', '3182550402163', 104.99]
  ]),
  family(gastro, 'cat', 'Advance', 'Advance Veterinary Diets Gastroenteric Sensitive', [
    [1.5, '921503', '8410650215037', 24.99]
  ])
];
