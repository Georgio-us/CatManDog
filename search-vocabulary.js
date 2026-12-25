// Inputs are already lowercased and stripped of combining accents.
const aliases = new Map();
for (const group of [
  'leonardo леонардо', 'royal роял рояль', 'canin канин канін',
  'acana акана', 'orijen ориджен орижен оріджен оріжен', 'churu чуру',
  'hills хиллс хіллс', 'purina пурина пуріна', 'uniko унико уніко',
  'кошек кот кота коту коты котов кошка кошки кошке кіт котів кішка кішки кішок коти gato gata gatos gatas',
  'собак собака собаки собаке пес пса псов песик псів perro perra perros perras',
  'котят котенок котенка котята кошеня кошенят кошеняти gatito gatitos gatita gatitas kitten kittens',
  'щенков щенок щенка щенки цуценя цуценят cachorro cachorros puppy puppies',
  'корм корма корму alimento alimentos comida', 'сухои сухии seco seca',
  'влажныи мокрыи вологии humedo humeda',
  'наполнитель наполнителя наполнители наповнювач наповнювача наповнювачі arena arenas',
  'лакомства лакомство лакомств ласощі premios premio',
  'стерилизованных sterilised sterilized sterilisation стерилаизд стерилаизед стерілаизд стерілаизед стерилизед',
]) {
  const words = group.split(' ');
  for (const word of words) aliases.set(word, words[0]);
}

export function searchWord(word) {
  if (/^(стерилизован|стерилізован|кастрирован|кастрован|esterilizad)/u.test(word)) return 'стерилизованных';
  return aliases.get(word) ?? word;
}

const ignored = new Set(['для', 'para', 'de', 'del']);
const pets = new Map([['кошек','cat'], ['котят','cat'], ['собак','dog'], ['щенков','dog']]);
const categories = new Map([['корм','Корм'], ['pienso','Корм'], ['наполнитель','Наполнитель'], ['лакомства','Лакомства']]);

export function searchIntent(tokens) {
  const species = new Set(tokens.map(word => pets.get(word)).filter(Boolean));
  const category = categories.get(tokens.find(word => categories.has(word)));
  const food = category === 'Корм';
  const type = food && (tokens.includes('pienso') || tokens.includes('сухои')) ? 'dry'
    : food && tokens.includes('влажныи') ? 'wet' : null;
  const terms = tokens.filter(word => !ignored.has(word));
  // Species and category come from the SKU, even if the localized heading omits them.
  const keywords = terms.filter(word => !['кошек','собак'].includes(word) &&
    !categories.has(word) && !(type && ['сухои','влажныи'].includes(word)));
  return {
    terms, keywords,
    accepts: product => !product || (
      (!species.size || product.pet === 'both' || species.has(product.pet)) &&
      (!category || category === product.category) && (!type || product.foodType === type)
    )
  };
}
