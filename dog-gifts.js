// Component SKUs are choices within a set, not standalone inventory receipts.
export const dogSets = {
  'cmd-gift-box-dog-classic': { snack:'lamb', meal:'mini', toy:'blue' },
  'cmd-gift-box-dog-play': { snack:'boar', meal:'pumpkin', toy:'rope' }
};
export const dogChoices = {snack:['lamb','boar'], meal:['mini','pumpkin','pate'], toy:['blue','brown','rope','ball']};
export const dogItems = {
  training: ['rc-training-treats-110g','/media/dog/royal-canin-training-treats-110g-studio-v1.webp','Royal Canin Training Treats 110 g','Royal Canin Training Treats 110 г','Royal Canin Training Treats 110 г','Royal Canin Training Treats 110 g'],
  lamb: ['dog-true-origins-wild-lamb-salmon-100g','/media/dog/true-origins-wild-lamb-salmon-100g-studio-v1.webp','Cordero y salmón 100 g','Ягнёнок и лосось 100 г','Ягня та лосось 100 г','Lamb and salmon 100 g'],
  boar: ['TRW41619','/media/dog-gift/boar.webp','Pollo y jabalí 100 g','Курица и кабан 100 г','Курка та кабан 100 г','Chicken and wild boar 100 g'],
  mini: ['ROY1096000','/media/dog-gift/mini.webp','Royal Canin Mini Adult 85 g','Royal Canin Mini Adult 85 г','Royal Canin Mini Adult 85 г','Royal Canin Mini Adult 85 g'],
  pumpkin: ['TRU43255','/media/dog-gift/pumpkin.webp','True Origins Pure pollo y calabaza 150 g','True Origins Pure курица и тыква 150 г','True Origins Pure курка та гарбуз 150 г','True Origins Pure chicken and pumpkin 150 g'],
  pate: ['STU8858','/media/dog-gift/pate.webp','Stuzzy paté de pollo 150 g','Stuzzy паштет с курицей 150 г','Stuzzy паштет із куркою 150 г','Stuzzy chicken pâté 150 g'],
  blue: ['yagu-7516254-studio','/media/yagu/7516254-studio-v1.webp','Duvo+ hueso azul XS','Duvo+ голубая косточка XS','Duvo+ блакитна кісточка XS','Duvo+ blue bone XS'],
  brown: ['yagu-7516245-studio','/media/yagu/7516245-studio-v1.webp','Duvo+ hueso marrón XS','Duvo+ коричневая косточка XS','Duvo+ коричнева кісточка XS','Duvo+ brown bone XS'],
  rope: ['3270','/media/dog-gift/rope.webp','Trixie cuerda 15 cm','Trixie канат 15 см','Trixie канат 15 см','Trixie rope 15 cm'],
  ball: ['KAR501206','/media/dog-gift/ball.webp','Flamingo Alvin pelota','Flamingo Alvin мяч','Flamingo Alvin м’яч','Flamingo Alvin ball']
};
export const dogLabels = lang => Object.fromEntries(Object.entries(dogItems).map(([id,row])=>[id,row[{en:5, es:2,ru:3,uk:4}[lang] || 2]]));
export const dogCopy = {
  en: ['Dog gift house','With lamb and salmon','With chicken and wild boar','Two treats, wet food and a toy','Treats','Wet food','Toy','Change food','For adult dogs. Choose a True Origins Wild flavour, wet food and a toy. Includes a 110 g bag of Royal Canin Training Treats.','The photo shows one possible combination. We’ll pack anything that doesn’t fit in the gift house in a separate bag.'],
  es: ['Casita regalo para perros','Con cordero y salmón','Con pollo y jabalí','Dos premios, comida húmeda y un juguete','Premios','Comida húmeda','Juguete','Cambiar comida','Para perros adultos. Elige el sabor de True Origins Wild, la comida húmeda y el juguete. Incluye una bolsa de Royal Canin Training Treats de 110 g.','La foto muestra una combinación de ejemplo. Si algo no cabe en la casita, lo entregamos en una bolsa aparte.'],
  ru: ['Подарочный домик для собак','С ягнёнком и лососем','С курицей и кабаном','Два лакомства, влажный корм и игрушка','Лакомство','Влажный корм','Игрушка','Заменить корм','Для взрослых собак. Выберите вкус True Origins Wild, влажный корм и игрушку. В каждый набор входит пачка Royal Canin Training Treats 110 г.','На фото пример набора. Если что-то не поместится в домик, отдадим в отдельном пакете.'],
  uk: ['Подарунковий будиночок для собак','З ягням і лососем','З куркою та кабаном','Два види ласощів, вологий корм та іграшка','Ласощі','Вологий корм','Іграшка','Замінити корм','Для дорослих собак. Оберіть смак True Origins Wild, вологий корм та іграшку. У кожному наборі є пачка Royal Canin Training Treats 110 г.','На фото приклад набору. Якщо щось не вміститься в будиночок, віддамо в окремому пакеті.']
};
export function dogContents(config, lang) {
  const labels=dogLabels(lang);
  return [labels.training, 'True Origins Wild '+labels[config.snack], labels[config.meal], labels[config.toy]];
}
