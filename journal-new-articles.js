import { ukrainianArticle } from './journal-new-uk.js';
import { catFoodPreview } from './journal-cat-food.js';
import { catRecoveryArticle } from './journal-cat-recovery.js';
import { catHydrationArticle } from './journal-cat-hydration.js';
import { dogHarnessPreview } from './journal-dog-harness.js';
import { fleaTickPreview } from './journal-flea-tick.js';
import { neuteringPreview } from './journal-neutering.js';

const id = 'sphynx-food-label';
const media = '/media/journal';
const sources = [
  ['WSAVA - выбор корма', 'WSAVA - selección del alimento', 'https://wsava.org/global-guidelines/global-nutrition-guidelines/'],
  ['AAHA - питание, калорийность и оценка упитанности', 'AAHA - nutrición, calorías y condición corporal', 'https://www.aaha.org/wp-content/uploads/2021/06/new-2021-aaha-nutrition-and-weight-management-guidelines-with-ref.pdf'],
  ['Cornell Feline Health Center - кормление кошек', 'Cornell Feline Health Center - alimentación felina', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feeding-your-cat'],
  ['EFSA - терморегуляция кошек', 'EFSA - termorregulación en gatos', 'https://efsa.onlinelibrary.wiley.com/doi/full/10.2903/j.efsa.2023.8213'],
  ['EUR-Lex - маркировка кормов', 'EUR-Lex - etiquetado de alimentos para animales', 'https://eur-lex.europa.eu/eli/reg/2009/767/oj/spa'],
  ['FEDIAF - нормы питательных веществ в полнорационных кормах', 'FEDIAF - niveles de nutrientes en alimentos completos', 'https://europeanpetfood.org/self-regulation/nutritional-guidelines/'],
  ['VCA - выбор корма для котёнка и постепенный переход', 'VCA - elección del alimento para gatitos y transición gradual', 'https://vcahospitals.com/pediatric/kitten/nutrition/how-to-choose-the-right-kitten-food'],
  ['WSAVA - риски сырых рационов', 'WSAVA - riesgos de las dietas crudas', 'https://wsava.org/wp-content/uploads/2020/05/WSAVA-Global-Nutrition-Committee-Statement-on-Risks-of-Raw-Meat.pdf'],
  ['Royal Canin - Sphynx Adult', 'Royal Canin - Sphynx Adult', 'https://www.royalcanin.com/es/cats/products/retail-products/sphynx-adult-2556'],
  ['ACANA - Indoor Entrée', 'ACANA - Indoor Entrée', 'https://emea.acana.com/es-ES/para-gatos/eu-aca-indoor-entree-cat.html'],
  ['Purina - Pro Plan Sterilised Adult с лососем', 'Purina - Pro Plan Sterilised Adult con salmón', 'https://www.vetcenter.purina.es/products/pienso-para-gatos-esterilizados-renal-plus-rico-en-salmon'],
  ['LEONARDO - Finest Selection Pure Chicken', 'LEONARDO - Finest Selection Pure Chicken', 'https://es.leonardo-catfood.com/leonardo-finest-selection-puro-en-pollo-16-x-85-g-es']
];

const previews = {
  ru: {
    section: 'Питание',
    title: 'Как выбрать корм для сфинкса',
    summary: 'Нужна ли породная формула, как отмерить порцию и какие сухие и влажные рационы стоит сравнить',
    intro: 'На одной пачке нарисован сфинкс, на другой написано «для стерилизованных кошек», а третья выглядит как обычный паштет. Все три могут подойти одному и тому же коту. Чтобы понять, с чего начать, посмотрите на возраст, упитанность и привычки своего сфинкса. А если корм уже подходит и кошка держит здоровый вес, ради названия породы на упаковке менять его не требуется.',
    coverAlt: 'Сфинкс ест из металлической миски на кухонном полу',
    sections: [
      {
        id: 'breed',
        title: 'Обязателен ли корм с надписью Sphynx',
        paragraphs: [
          'У канадского сфинкса почти нет шерсти, которая могла бы удерживать тепло. В прохладных условиях кошка может тратить больше энергии на поддержание температуры. Но эта особенность не даёт универсальной прибавки к порции. Два сфинкса одного веса могут есть по-разному: один много играет и остаётся стройным, другой кастрирован, живёт в тёплой квартире и прибавляет на той же порции.',
          'Для здорового взрослого сфинкса подойдёт полнорационный корм для взрослых кошек, если он хорошо его переносит и сохраняет здоровую упитанность. Породная формула тоже может подойти. Смысл её пробовать появляется, когда её свойства отвечают конкретной задаче, например когда кошке по оценке ветеринара нужно больше энергии и ей удобнее съедать меньший объём.'
        ]
      },
      {
        id: 'age',
        title: 'Начните с возраста и упитанности',
        subsections: [
          {
            title: 'Котёнок и взрослая кошка',
            paragraphs: ['Котёнку нужен полнорационный корм для роста. В Испании ищите на упаковке слова para gatitos или crecimiento. Для здоровой взрослой кошки ищите para gatos adultos. Если котёнка кастрировали до завершения роста, обсудите с ветеринаром, как скорректировать порцию и когда перейти на взрослый корм. Одна лишь пометка sterilised на упаковке не говорит, что корм подходит растущему котёнку.']
          },
          {
            title: 'Вес на весах и форма тела',
            paragraphs: ['Следите за изменением веса в одинаковых условиях и оценивайте форму тела на ощупь. При нормальной упитанности рёбра легко прощупываются под тонким слоем жира, а при взгляде сверху за рёбрами заметна талия. Если сфинкс худеет при хорошем аппетите, внезапно начинает есть намного больше или регулярно страдает от рвоты либо диареи, обратитесь к ветеринару. Возьмите фото упаковки и запишите, сколько корма и лакомств он обычно получает за день.']
          }
        ]
      },
      {
        id: 'alimento-completo',
        title: 'Сухой и влажный корм в одном рационе',
        paragraphs: [
          'И сухой, и влажный корм могут быть основой рациона. Ищите на испанской упаковке alimento completo или pienso completo. Пометка complementario означает, что продукт рассчитан на использование вместе с другими кормами. Это важно и для влажных паучей: два очень похожих на вид пакета могут содержать полноценный обед и добавку к нему.',
          'Влажный корм приносит больше воды с едой. Сухой удобно взвешивать и использовать в кормушке-головоломке. Выбирайте текстуру, которую кот охотно ест, и держите свежую воду в доступе при любом формате. Если сочетаете сухой и влажный корм, начните с таблицы смешанного кормления производителя либо пересчитайте общую калорийность.',
          'Требования «не менее 80% белка» в рекомендациях FEDIAF для кошек нет. Доля мясных ингредиентов в рецепте и доля сырого белка в готовом корме показывают разные вещи. А чтобы сравнить содержание белка в пауче и гранулах, нужно учесть влажность или перевести показатели в граммы на одинаковое количество калорий.'
        ],
        photo: {
          src: media + '/reading-the-pouch-v2.webp',
          alt: 'Рука ставит пакетик влажного корма рядом с металлической миской',
          caption: 'У влажного корма проверьте пометку completo или complementario'
        }
      },
      {
        id: 'examples',
        title: 'Четыре рациона, которые можно сравнить',
        paragraphs: ['Это примеры для здоровых взрослых кошек. По данным испанских карточек производителей можно сравнить назначение, формат и заявленные показатели. Этикетка помогает подобрать кандидата, а переносимость и динамика веса покажут, насколько удачным оказался выбор.'],
        subsections: [
          {
            title: 'Royal Canin Sphynx Adult',
            paragraphs: ['Сухая породная формула для сфинксов старше 12 месяцев. Производитель указывает 23% жира и описывает корм как высококалорийный. Есть смысл рассмотреть его, если нужна энергетически плотная порция. Для сфинкса, который уже набирает вес, начните со сверки суточных калорий.']
          },
          {
            title: 'ACANA Indoor Entrée',
            paragraphs: ['Сухой рацион для взрослых домашних кошек, в том числе стерилизованных. Производитель указывает 14% жира и 3630 ккал/кг. Его можно рассмотреть для взрослого сфинкса, который живёт дома и хорошо переносит этот рецепт. Калорийность указана прямо в карточке, поэтому проще пересчитать порцию при смене корма.'],
            links: [{ label: 'ACANA Indoor Entrée в каталоге', productId: 'acana-indoor' }]
          },
          {
            title: 'Purina Pro Plan Sterilised Adult с лососем',
            paragraphs: ['Полнорационный сухой корм для взрослых стерилизованных кошек. В испанской карточке Renal Plus заявлено 12% жира. Это бытовой рацион для здорового питомца. Если ветеринар назначил корм при болезни почек, уточните у него подходящую лечебную формулу.']
          },
          {
            title: 'LEONARDO Finest Selection Pure Chicken',
            paragraphs: ['Полнорационный влажный корм с курицей для кошек от года. Производитель указывает 80% влажности. Подойдёт как вариант для кошки, которая предпочитает влажную текстуру, или как часть смешанного рациона. Сравнивайте его с сухими кормами по калориям порции: вода меняет проценты на этикетке.'],
            links: [{ label: 'LEONARDO Pure Chicken в каталоге', productId: 'leonardo-wet-pure-chicken' }]
          }
        ]
      },
      {
        id: 'racion',
        title: 'Как отмерить порцию и перейти на новый корм',
        paragraphs: [
          'Весы полезнее мерного стакана. Корм с калорийностью 3630 ккал/кг даёт примерно 36 ккал в 10 г. Если к порции добавляется влажный корм или ежедневное лакомство, это тоже часть суточного рациона. Пример помогает считать калории и не задаёт норму для конкретной кошки. Если на пачке калорийность не указана, уточните её у производителя.',
          'Если кошка здорова и вы меняете обычный рацион, постепенно подмешивайте новый корм к прежнему в течение примерно недели. Следите за аппетитом и стулом. После перехода взвешивайте кошку в одинаковых условиях и оценивайте тенденцию, а не одно измерение. Если назначена лечебная диета, порядок перехода согласуйте с ветеринаром.'
        ]
      },
      {
        id: 'extras',
        title: 'Нужны ли добавки и домашняя еда',
        paragraphs: [
          'В полнорационном корме для соответствующего возраста уже предусмотрены необходимые питательные вещества, включая таурин. Отдельные добавки подбирают под конкретную задачу с ветеринаром. Слова «холистик» или «без зерна» сами по себе не объясняют, подходит ли рацион вашей кошке. Полезнее проверить назначение, калорийность и то, насколько открыто производитель отвечает на вопросы о составе и контроле качества.',
          'Если хотите кормить домашней едой постоянно, попросите ветеринарного диетолога составить и рассчитать рецепт. У сырого мяса есть микробиологические риски для животных и людей в доме, а доказанного преимущества перед сбалансированным приготовленным рационом WSAVA не отмечает.'
        ]
      }
    ],
    takeaway: {
      title: 'Что проверить перед покупкой',
      items: ['Полнорационный ли это корм и подходит ли он по возрасту?', 'Сколько калорий в дневной порции с учётом паучей и лакомств?', 'Как меняются вес и упитанность кошки на текущем рационе?']
    }
  },
  es: {
    section: 'Alimentación',
    title: 'Cómo elegir comida para un gato esfinge',
    summary: 'Cuándo tiene sentido una fórmula para la raza, cómo calcular la ración y qué opciones secas y húmedas puedes comparar',
    intro: 'Una bolsa lleva la foto de un esfinge, otra dice «para gatos esterilizados» y la tercera parece un paté corriente. Las tres podrían servir para el mismo gato. Para decidir por dónde empezar, piensa en su edad, su condición corporal y lo que hace en un día normal. Si ya come bien y mantiene un peso saludable con su alimento, la mención de la raza en el envase no es un motivo suficiente para cambiarlo.',
    coverAlt: 'Gato esfinge comiendo en un cuenco de metal en el suelo de la cocina',
    sections: [
      {
        id: 'breed',
        title: '¿Hace falta un alimento específico para esfinges?',
        paragraphs: [
          'El esfinge canadiense apenas tiene pelo que le ayude a conservar el calor. En un ambiente frío puede gastar más energía en mantener su temperatura corporal. Eso no se traduce en un aumento fijo de la ración. Dos esfinges del mismo peso pueden necesitar cantidades distintas: uno pasa el día jugando y se mantiene esbelto, mientras que otro está esterilizado, vive en una casa cálida y gana peso con esa misma ración.',
          'Un esfinge adulto sano puede comer un alimento completo para gatos adultos si lo tolera y conserva una condición corporal saludable. Una fórmula para la raza también puede encajar. Tiene sentido valorarla cuando sus características resuelven una necesidad concreta, por ejemplo, si el veterinario considera que el gato necesita más energía y le resulta más fácil comer una cantidad pequeña.'
        ]
      },
      {
        id: 'age',
        title: 'Ten en cuenta la edad y la condición corporal',
        subsections: [
          {
            title: 'Gatitos y adultos',
            paragraphs: ['Un gatito necesita un alimento completo formulado para el crecimiento. Busca «para gatitos» o «crecimiento». Para un gato adulto sano, busca la indicación «para gatos adultos». Si esterilizas a tu gato antes de que termine de crecer, habla con el veterinario sobre la ración y el momento de pasar al alimento de adulto. La indicación «esterilizado» por sí sola no confirma que un producto sirva para un gatito.']
          },
          {
            title: 'Observa el peso y palpa las costillas',
            paragraphs: ['Pésalo en condiciones parecidas y comprueba su forma con las manos. En un gato con condición corporal adecuada, las costillas se palpan con facilidad bajo una capa fina de grasa y se aprecia la cintura por detrás de las costillas al mirarlo desde arriba. Si pierde peso pese a comer bien, de repente tiene mucha más hambre o presenta vómitos o diarrea recurrentes, consúltalo con el veterinario. Lleva una foto de la etiqueta y anota lo que come en un día, incluidos los premios.']
          }
        ]
      },
      {
        id: 'alimento-completo',
        title: '¿Seco, húmedo o una combinación?',
        paragraphs: [
          'Tanto el seco como el húmedo pueden ser la base de la dieta. Busca «alimento completo» o «pienso completo» en el envase. Un producto complementario está pensado para darse junto con otros alimentos. Incluso dos sobres húmedos que se parecen mucho pueden cumplir funciones distintas: uno sirve como comida principal y el otro como complemento.',
          'El húmedo aporta más agua con la comida. El seco se puede pesar con facilidad y usar en un comedero interactivo. Elige una textura que el gato coma a gusto y déjale agua fresca con cualquier formato. Si combinas dos alimentos, consulta la guía de alimentación mixta del fabricante o calcula la energía total de ambas porciones.',
          'Las guías de FEDIAF para gatos no exigen un 80% de proteína. El porcentaje de ingredientes cárnicos y el porcentaje de proteína bruta del alimento describen cosas distintas. Si comparas la proteína de un sobre con la de unas croquetas, ten en cuenta la humedad o calcula cuántos gramos aporta cada producto para las mismas calorías.'
        ],
        photo: {
          src: media + '/reading-the-pouch-v2.webp',
          alt: 'Una mano coloca un sobre de comida húmeda junto a un cuenco de metal',
          caption: 'Comprueba si el alimento húmedo es completo o complementario'
        }
      },
      {
        id: 'examples',
        title: 'Cuatro alimentos que puedes comparar',
        paragraphs: ['Estos ejemplos se dirigen a gatos adultos sanos. Las fichas españolas de los fabricantes permiten comparar a qué gatos va dirigido cada alimento, su formato y sus valores declarados. La etiqueta ayuda a elegir un candidato. La tolerancia y la evolución del peso ayudan a valorar si la elección funciona.'],
        subsections: [
          {
            title: 'Royal Canin Sphynx Adult',
            paragraphs: ['Alimento seco formulado para esfinges de más de 12 meses. Royal Canin declara un 23% de grasa y describe la fórmula como muy calórica. Puede interesarte cuando busques aportar más energía en menos cantidad. Si tu gato ya está ganando peso, empieza por revisar cuántas calorías recibe al día.']
          },
          {
            title: 'ACANA Indoor Entrée',
            paragraphs: ['Alimento seco para gatos adultos de interior, incluidos los esterilizados. El fabricante indica un 14% de grasa y 3630 kcal/kg. Es una opción para un esfinge adulto de interior que tolere la receta. El dato energético publicado facilita comparar la ración con la de su alimento anterior.'],
            links: [{ label: 'ACANA Indoor Entrée en CatManDog', productId: 'acana-indoor' }]
          },
          {
            title: 'Purina Pro Plan Sterilised Adult con salmón',
            paragraphs: ['Alimento seco completo para gatos adultos esterilizados. La ficha española de Renal Plus declara un 12% de grasa. Es un alimento de mantenimiento para un gato sano. Si tu veterinario ha prescrito una dieta por una enfermedad renal, pídele que te indique la fórmula terapéutica adecuada.']
          },
          {
            title: 'LEONARDO Finest Selection Pure Chicken',
            paragraphs: ['Alimento húmedo completo con pollo para gatos a partir de un año. Su ficha indica un 80% de humedad. Puede encajar si tu gato prefiere una textura húmeda o si quieres combinar dos formatos. Para compararlo con un seco, fíjate en las calorías de la porción: el agua influye en los porcentajes de la etiqueta.'],
            links: [{ label: 'LEONARDO Pure Chicken en CatManDog', productId: 'leonardo-wet-pure-chicken' }]
          }
        ]
      },
      {
        id: 'racion',
        title: 'Cómo pesar la ración y cambiar de alimento',
        paragraphs: [
          'Usa una báscula de cocina para medir la cantidad. Con un alimento de 3630 kcal/kg, 10 g aportan unas 36 kcal. Si añades un sobre húmedo o un premio, esa energía también cuenta en el total del día. El cálculo sirve para comparar raciones, y las necesidades dependen de cada gato. Si la etiqueta no indica el aporte energético, pregúntaselo al fabricante.',
          'Para cambiar de alimento a un gato sano, incorpora poco a poco el nuevo al habitual durante aproximadamente una semana. Observa el apetito y las heces. Una vez terminado el cambio, pesa al gato en condiciones similares y valora la tendencia que muestran varias mediciones. Si sigue una dieta prescrita, acuerda la transición con su veterinario.'
        ]
      },
      {
        id: 'extras',
        title: '¿Necesita suplementos o comida casera?',
        paragraphs: [
          'Un alimento completo para su etapa de vida ya aporta los nutrientes necesarios, entre ellos la taurina. Decide con el veterinario si existe algún motivo para añadir un suplemento. Términos como «holístico» o «sin cereales» dicen poco sobre si la receta encaja con tu gato. Es más útil comprobar la etapa de vida, las calorías y la información que facilita el fabricante sobre su formulación y sus controles.',
          'Si quieres darle comida casera a diario, pide a un veterinario especializado en nutrición que formule la receta. La carne cruda puede transmitir microorganismos a los animales y a las personas de la casa. La WSAVA señala que no se han documentado ventajas frente a una dieta cocinada y equilibrada.'
        ]
      }
    ],
    takeaway: {
      title: 'Qué mirar antes de comprar',
      items: ['¿Es un alimento completo para la etapa de vida de mi gato?', '¿Cuántas calorías suma al día con los sobres y los premios?', '¿Cómo evolucionan su peso y su condición corporal con la dieta actual?']
    }
  }
};

export function editorialBlockText([kind, content]) {
  if (kind === 'products') return content.flatMap(product => [product.name, product.size]);
  if (kind === 'links') return content.map(link => link.label);
  return kind === 'tool' ? [] : [content].flat(2);
}

function withReadingTime(article, language) {
  const wordCount = [
    article.title,
    article.summary,
    article.intro,
    ...article.sections.flatMap(section => [
      section.title,
      ...(section.paragraphs ?? []),
      ...(section.blocks ?? []).flatMap(editorialBlockText),
      ...(section.subsections ?? []).flatMap(subsection => [subsection.title, ...subsection.paragraphs])
    ]),
    ...(article.takeaway?.items ?? [])
  ].join(' ').split(/\s+/u).length;
  const minutes = Math.ceil(wordCount / 160);
  const minuteForms = language === 'uk'
    ? { one: 'хвилина', few: 'хвилини', many: 'хвилин', other: 'хвилин' }
    : { one: 'минута', few: 'минуты', many: 'минут', other: 'минут' };

  return {
    ...article,
    wordCount,
    time: language === 'es'
      ? `${minutes} min de lectura`
      : `${minutes} ${minuteForms[new Intl.PluralRules(language).select(minutes)]}`
  };
}

export function newJournalArticles(language) {
  const sourceLanguage = language === 'uk' ? 'ru' : language;
  const article = previews[sourceLanguage];
  if (!article) return [];

  const sphynxPreview = {
    ...article,
    id,
    relatedIds: ['choosing-cat-food', 'cat-neutering'],
    cover: { src: media + '/sphynx-cover-v2.webp', alt: article.coverAlt },
    sources: sources.map(([ru, es, url]) => ({ url, label: language === 'es' ? es : ru }))
  };

  return [
    dogHarnessPreview(language),
    fleaTickPreview(language),
    catHydrationArticle(language),
    catFoodPreview(language),
    catRecoveryArticle(language),
    neuteringPreview(language),
    sphynxPreview
  ]
    .map(entry => withReadingTime(language === 'uk' && !['cat-neutering', 'choosing-cat-food', 'cat-water-intake', 'cat-neutering-recovery', 'flea-tick-valencia', 'choosing-dog-harness'].includes(entry.id) ? ukrainianArticle(entry) : entry, language));
}
