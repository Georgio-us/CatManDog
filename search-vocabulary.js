export function normalizeSearch(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

// Normalize the dictionary just like user input (й, ї, accented Spanish).
const aliases = new Map();
const prefixes = new Map();
function group(words, complete = false) {
  const values = normalizeSearch(words).split(' ');
  for (const word of values) {
    aliases.set(word, values[0]);
    if (complete) for (let n = 2; n < word.length; n++) {
      const prefix = word.slice(0,n);
      prefixes.set(prefix, prefixes.has(prefix) && prefixes.get(prefix) !== values[0] ? null : values[0]);
    }
  }
}

for (const words of [
  'leonardo леонардо', 'royal роял рояль', 'canin канин канін каннин конин',
  'acana акана', 'orijen ориджен ориджин орижен оріджен оріжен', 'churu чуру',
  'hills хиллс хіллс хилс', 'purina пурина пуріна', 'uniko унико уніко юнико юніко',
  'heybopet хейбопет хейбопэт', 'sanicat саникэт саникат саникет санікет',
  'ownat оунат овнат', 'sterilised neutered spayed sterilized стерилайзд стерилайзед стерілайзд стерілайзед стерилизед',
  'котят котенок котенка котята кошеня кошенят кошеняти gatito gatitos gatita gatitas kitten kittens киттен',
  'щенков щенок щенка щенки цуценя цуценят цуценяти cachorro cachorros puppy puppies',
]) group(words,true);

for (const words of [
  'кошек cat cats feline кот кота коту коты котов кошка кошки кошке кіт котів кішка кішки кішок коти gato gata gatos gatas кошачий кошачья кошачьи кошачьего котячий котяча котячі',
  'собак dog dogs canine собака собаки собаке пес пса псов песик псів perro perra perros perras собачий собачьи собача собачья',
  'корм food корма корму alimento alimentos comida', 'сухой dry kibble сухий seco seca сушка pienso',
  'влажный wet canned мокрый вологий humedo humeda консервы консерви latas',
  'наполнитель litter наполнителя наполнители наповнювач наповнювача наповнювачі arena arenas песок',
  'лакомства treat treats лакомство лакомств ласощі premios premio вкусняшки вкусняшка смаколики снеки снэки snacks snack',
  'поилка fountain fountains drinker drinkers поилки фонтан фонтаны фонтанчик автопоилка поїлка поїлки fuente fuentes bebedero bebederos',
  'фильтр filter filters фильтры фільтр фільтри filtro filtros', 'кормушка feeder feeders кормушки автокормушка автокормушки годівниця автогодівниця',
  'лоток tray trays litterbox лотка лотки туалет туалета arenero areneros', 'миска bowl bowls миски миску cuenco cuencos',
  'переноска carrier carriers переноски переноску transportin transportines', 'лежанка bed beds лежанки лежак лежаки лежанку',
  'когтеточка scratcher scratchers когтеточки rascador rascadores кігтеточка кігтеточки', 'игрушка toy toys игрушки іграшки іграшка juguete juguetes',
  'пауч паучи паучей pouch', 'курица курицей курятина куркою курка chicken pollo',
  'беспроводной wireless cordless беспроводная беспроводные бездротова бездротовий inalambrica inalambrico',
  'тунец тунцом тунцем tuna atun', 'лосось лососем salmon', 'ягненок ягненком lamb cordero',
  'тофу tofu', 'sterilised neutered spayed стерильных стерильного стерильной',
]) group(words);

export function searchWord(word) {
  if (/^(стерилизован|стерилізован|кастрирован|кастрован|esterilizad|castrad)/u.test(word)) return 'sterilised';
  return aliases.get(word) ?? word;
}

export function completeWord(word) {
  if (word === 'кор') return 'корм';
  if (/^(поил|поіл|bebede|фонтан|автопоил)/u.test(word)) return 'поилка';
  if (/^(наполн|наповн)/u.test(word)) return 'наполнитель';
  if (/^(стерилиз|стериліз|esteriliz)/u.test(word)) return 'sterilised';
  return aliases.has(word) ? searchWord(word) : prefixes.get(word) || searchWord(word);
}

const ignored = new Set(['for','with','the','and','of','для','para','de','del','mi','с','con','з','із','со']);
const pets = new Map([['кошек','cat'], ['котят','cat'], ['собак','dog'], ['щенков','dog']]);
const categories = new Map([['корм','Корм'], ['наполнитель','Наполнитель'], ['лакомства','Лакомства']]);
const groups = new Map([['поилка','drinkers'],['лоток','trays'],['миска','bowls'],['кормушка','feeders'],['переноска','carriers']]);

export function searchIntent(tokens) {
  const species = new Set(tokens.map(word => pets.get(word)).filter(Boolean));
  const category = categories.get(tokens.find(word => categories.has(word)));
  const type = tokens.includes('влажныи') ? 'wet' : tokens.includes('сухои') ? 'dry' : null;
  const group = groups.get(tokens.find(word => groups.has(word)));
  const terms = tokens.filter(word => !ignored.has(word));
  const keywords = terms.filter(word => !['кошек','собак','влажныи','сухои'].includes(word) &&
    !categories.has(word) && !groups.has(word));
  return {
    terms, keywords,
    accepts: (product, productGroup) => !product || (
      (!species.size || product.pet === 'both' || species.has(product.pet)) &&
      (!category || category === product.category) && (!type || product.foodType === type) &&
      (!group || group === productGroup) &&
      (group !== 'drinkers' || tokens.includes('фильтр') || !/фильтр|filter|filtro/i.test(product.name)) &&
      (group !== 'trays' || !/лопатк|коврик|совок/i.test(product.name) || keywords.length)
    )
  };
}
