// One bag, including tax, excluding delivery and multi-buy discounts. Never sent to the storefront.
const dog = 'https://www.miscota.es/perros/royal-canin/royal-canin-maxi-puppy';
const cat = 'https://www.miscota.es/gatos/advance/pr-521089';
const dogK = 'https://www.kiwoko.com/perros/comida-para-perros/pienso-seco-para-perros/pienso-razas-grandes/royal-canin-puppy-maxi-pienso-para-perros/ROY153439_M.html';
const catK = 'https://www.kiwoko.com/gatos/comida-para-gatos/dietas-veterinarias/alimentacion-seca/advance-veterinary-diets-gastroenteric-sensitive-pienso-para-gatos/ADV921503_M.html';

function decision(priceCents, miscota, kiwoko, feline = false) {
  const offers = [{ shop: 'Miscota', cents: miscota, url: feline ? cat : dog }];
  if (kiwoko) offers.push({ shop: 'Kiwoko', cents: kiwoko, url: feline ? catK : dogK });
  return { priceCents, checkedAt: '2026-12-27', offers,
    reason: 'Цена владельца выше розницы конкурентов, чтобы сохранить маржу с учётом времени на закупку и доставку' };
}
export const decemberFoodPrices = new Map([
  ['rc-maxi-puppy-1kg', decision(899, 795, 799)],
  ['rc-maxi-puppy-4kg', decision(3399, 2437, 3229)],
  ['rc-maxi-puppy-10kg', decision(6999, 5173, null)],
  ['rc-maxi-puppy-15kg', decision(10499, 7419, 7299)],
  ['advance-gastro-sensitive-1500g', decision(2499, 1603, 1719, true)]
]);
