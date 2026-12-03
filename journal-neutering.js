const sources = [
  ['WSAVA - рекомендации по стерилизации', 'WSAVA - guía sobre control reproductivo', 'https://wsava.org/wp-content/uploads/2024/05/J-of-Small-Animal-Practice-2024-Romagnoli-WSAVA-guidelines-for-the-control-of-reproduction-in-dogs-and-cats.pdf'],
  ['AVMA - возраст для плановой операции', 'AVMA - edad orientativa para la intervención', 'https://ebusiness.avma.org/files/productdownloads/mcm-client-brochures-spay-neuter-2022.pdf'],
  ['BOE - Закон Испании 7/2023, статья 26', 'BOE - Ley 7/2023, artículo 26', 'https://www.boe.es/eli/es/l/2023/03/28/7/con#a26'],
  ['VCA - течка у кошек', 'VCA - el celo en las gatas', 'https://vcahospitals.com/vitality/know-your-pet/estrus-cycles-in-cats'],
  ['VCA - стерилизация кошек', 'VCA - esterilización de gatas', 'https://vcahospitals.com/know-your-pet/spaying-in-'],
  ['VCA - кастрация котов и поведение', 'VCA - castración del gato macho y comportamiento', 'https://vcahospitals.com/know-your-pet/cat-behavior-and-training-cat-neutering-and-behavior'],
  ['AAHA - подготовка к анестезии', 'AAHA - preparación para la anestesia', 'https://www.aaha.org/resources/2020-aaha-anesthesia-and-monitoring-guidelines-for-dogs-and-cats/'],
  ['VCA - уход после операции', 'VCA - cuidados al volver a casa', 'https://vcahospitals.com/know-your-pet/surgical-discharge-instructions-for-cats'],
  ['VCA - защита разреза и сроки снятия швов', 'VCA - protección de la incisión y retirada de puntos', 'https://vcahospitals.com/know-your-pet/care-of-surgical-incisions-in-cats']
];

export const neuteringSeo = {
  es: {
    title: 'Esterilización de gatos: cuándo hacerlo y cuidados posteriores',
    description: 'Qué hablar con el veterinario antes de esterilizar a tu gato o gata, cómo cuidarlo en casa tras la operación y cuándo llamar a la clínica.'
  },
  ru: {
    title: 'Стерилизация кошек и кастрация котов: когда делать и как ухаживать',
    description: 'Что обсудить с ветеринаром перед операцией, как ухаживать за кошкой или котом дома после неё и в каких случаях звонить в клинику.'
  },
  uk: {
    title: 'Стерилізація кішок і кастрація котів: коли робити й як доглядати',
    description: 'Що обговорити з ветеринаром перед операцією, як доглядати за кішкою чи котом удома після неї та коли телефонувати в клініку.'
  }
};

const copy = {
  ru: {
    section: 'Здоровье',
    title: 'Стерилизация кошек и кастрация котов',
    summary: 'Когда записаться на операцию, чем она различается у кошек и котов и как проходит восстановление дома',
    intro: 'Если кошка вчера впервые начала громко звать кота, запись на операцию не потеряла смысл. Если котёнок ещё маленький, тоже есть о чём поговорить с врачом заранее. Здесь разберём, когда звонить в клинику, что спросить перед наркозом и как отличить обычное восстановление от ситуации, когда уже нужна помощь.',
    coverAlt: 'Полосатая кошка отдыхает дома в послеоперационной попоне',
    sections: [
      {
        id: 'timing',
        title: 'Когда записываться на операцию',
        subsections: [
          {
            title: 'Если течки ещё не было',
            paragraphs: ['Обсудите дату с ветеринаром на одном из первых визитов с котёнком. Для кошек и котов, которых не планируют использовать в разведении, Американская ветеринарная ассоциация поддерживает операцию к пяти месяцам. Ждать первой течки или первого помёта ради здоровья либо характера не требуется. В Испании статья 26 закона 7/2023 предусматривает хирургическую стерилизацию до шести месяцев, с исключением для животных, зарегистрированных как племенные у зарегистрированного заводчика. Готовность конкретного котёнка к наркозу оценивает ветеринар.']
          },
          {
            title: 'Если первая течка уже началась или прошла',
            paragraphs: ['Течка обычно заметна по поведению: кошка громко мяукает, трётся, катается по полу и может отводить хвост в сторону. Это период половой восприимчивости. Заметное кровотечение для кошачьей течки нетипично, поэтому при крови или необычных выделениях свяжитесь с клиникой.',
              'Позвоните в клинику и скажите, когда начались или закончились признаки и могла ли кошка встретиться с некастрированным котом. Во время течки операция возможна. Ветеринар решит, оперировать сейчас или назначить другую дату. До визита держите кошку дома отдельно от некастрированных котов: беременность возможна уже в первую течку. При рвоте, диарее, отказе от еды или выраженной вялости сообщите врачу заранее. Он решит, нужен ли осмотр и стоит ли переносить плановую операцию.']
          }
        ],
        links: [{ label: 'Ветеринарные клиники Валенсии', href: '/#/useful/clinics' }]
      },
      {
        id: 'procedure',
        title: 'Почему у кошки операция обычно сложнее',
        subsections: [
          {
            title: 'У кошки удаляют яичники',
            paragraphs: ['Под общей анестезией хирург получает доступ к органам через брюшную стенку. Часто это небольшой разрез на животе, хотя доступ зависит от техники. При овариэктомии удаляют оба яичника. При овариогистерэктомии удаляют яичники и матку. Яйцеклетки находятся в яичниках, отдельно их не извлекают. При обоих вариантах удаление яичников прекращает течки и исключает беременность. Если хотите знать, какой вариант предлагает клиника, спросите до операции.']
          },
          {
            title: 'У кота обычно достаточно небольших разрезов',
            paragraphs: ['При обычной кастрации оба семенника удаляют через небольшие разрезы на мошонке. Брюшную полость обычно не открывают, поэтому вмешательство менее обширное. Коту всё равно нужны анестезия, обезболивание и наблюдение дома. Если один или оба семенника не опустились, операция может потребовать доступа через пах или живот. Внешний вид ранки и сроки ухода в этом случае будут другими.']
          }
        ]
      },
      {
        id: 'preparation',
        title: 'Что уточнить накануне',
        paragraphs: ['Попросите записать, до какого времени можно давать еду и воду и что делать с обычными лекарствами. Сроки меняются в зависимости от возраста, здоровья и плана анестезии. Если питомец успел поесть или вы уже дали лекарство, сообщите об этом при приёме. Возьмите ветеринарный паспорт и расскажите о хронических болезнях, прошлых реакциях на наркоз и недавних симптомах.',
          'Заранее подготовьте закрывающуюся переноску с чистой впитывающей подстилкой. Перед выпиской уточните, когда можно дать воду и еду, как давать назначенное обезболивающее, какая защита нужна и куда звонить ночью. Запишите дату контрольного осмотра и узнайте, нужно ли возвращаться для снятия швов.'],
        links: [{ label: 'Переноска Yagu Gulliver Frida', productId: 'yagu-1128077-studio' }]
      },
      {
        id: 'recovery',
        title: 'Как помочь питомцу восстановиться дома',
        subsections: [
          {
            title: 'Первые часы после наркоза',
            paragraphs: ['Поставьте переноску на пол в тихой комнате и устройте место для отдыха без прыжков на диван и подоконник. Держите питомца дома и временно оградите от активных игр с другими животными. В первые часы возможна сонливость и сниженный аппетит. Состояние должно постепенно улучшаться. Кормите и давайте лекарства по выписке. Человеческие обезболивающие самостоятельно не давайте.']
          },
          {
            title: 'Попона, воротник и шов',
            paragraphs: ['До разрешения врача не давайте питомцу вылизывать или разгрызать разрез. Вылизывание может занести бактерии в рану или повредить швы. Для кошки после разреза на животе клиника может подобрать послеоперационную попону или защитный воротник. У кота с разрезами на мошонке попона может не закрывать нужную область. Подходящую защиту выбирает врач. Держите разрез сухим, осматривайте его ежедневно и не наносите антисептики или мази без назначения.',
              'Ограничения на бег и прыжки часто действуют 7-14 дней. Если снаружи есть швы, которые нужно снимать, это нередко делают на 10-14-й день. У отдельных операций сроки отличаются. Даже если кошка снова играет на второй день, придерживайтесь срока из выписки до контроля или разрешения ветеринара.']
          },
          {
            title: 'Когда звонить в клинику',
            paragraphs: ['Свяжитесь с клиникой, если разрез расходится, отёк или краснота нарастают, появился неприятный запах или выделения. Также позвоните при повторной рвоте, усиливающейся вялости или если аппетит не возвращается в срок, который назвал врач. При затруднённом дыхании, потере сознания, сильном или непрекращающемся кровотечении нужна срочная ветеринарная помощь.']
          }
        ]
      },
      {
        id: 'behavior',
        title: 'Изменится ли характер',
        paragraphs: ['Стерилизация прежде всего влияет на поведение, связанное с половыми гормонами. У кошки уходят брачные крики и беспокойство во время течки. У кота могут уменьшиться метки, попытки сбежать и драки из-за поиска партнёра. Если привычка метить уже закрепилась или связана со стрессом, она может сохраниться. Любовь к играм, общительность и привязанность обычно остаются. До первой течки ещё нет поведения, связанного с ней, но сам по себе ранний срок ничего не гарантирует о будущем темпераменте.',
          'После восстановления следите за весом. Энергетические потребности могут снизиться. Сравнивайте порции по калориям и учитывайте лакомства. Переход на другой повседневный корм имеет смысл обсуждать отдельно от первых дней после операции.'],
        links: [{ label: 'Как выбрать корм для сфинкса', articleId: 'sphynx-food-label' }]
      }
    ],
    takeaway: {
      title: 'Что записать перед выпиской',
      items: ['Когда дать еду, воду и назначенные лекарства?', 'Как защитить разрез и сколько дней ограничивать активность?', 'Когда контрольный осмотр и куда звонить, если состояние ухудшится?']
    }
  },
  es: {
    section: 'Salud',
    title: 'Esterilización de gatos y gatas',
    summary: 'Cuándo pedir cita, en qué se diferencian las operaciones y cómo cuidar a tu gato al volver a casa',
    intro: 'Si tu gata empezó ayer a maullar como nunca y sospechas que ha entrado en celo, todavía puedes pedir cita. Si tienes un gatito, merece la pena hablarlo en las primeras visitas. Aquí repasamos qué contar a la clínica, cómo preparar la vuelta a casa y qué señales indican que el gato necesita ayuda.',
    coverAlt: 'Gata atigrada descansando en casa con un body posoperatorio',
    sections: [
      {
        id: 'timing',
        title: 'Cuándo pedir cita para esterilizar',
        subsections: [
          {
            title: 'Antes del primer celo',
            paragraphs: ['Habla de la fecha con el veterinario en una de las primeras visitas del gatito. La AVMA apoya esterilizar a los gatos y gatas que no se destinen a la cría hacia los cinco meses. Esperar al primer celo o a la primera camada no aporta un beneficio conocido. En España, el artículo 26 de la Ley 7/2023 establece la esterilización quirúrgica antes de los seis meses, salvo para los ejemplares inscritos como reproductores a nombre de un criador registrado. El veterinario valora si el gatito está listo para la anestesia.']
          },
          {
            title: 'Si el primer celo ha empezado o ya ha pasado',
            paragraphs: ['El celo suele reconocerse por el comportamiento. La gata maúlla mucho, se frota, rueda por el suelo y puede apartar la cola hacia un lado. Es el periodo en el que está receptiva al apareamiento. El sangrado visible no es habitual durante el celo. Si ves sangre o una secreción anormal, consulta con la clínica.',
              'Llama y cuenta cuándo empezaron o terminaron los signos y si pudo estar con un macho sin castrar. Se puede esterilizar durante el celo. El veterinario valorará si conviene hacerlo en ese momento o dar otra fecha. Hasta la visita, mantenla en casa y separada de machos sin castrar. Puede quedar preñada desde el primer celo. Si antes de la operación aparecen vómitos, diarrea, falta de apetito o mucho decaimiento, avisa: el equipo decidirá si necesita una revisión o si conviene aplazar la cirugía programada.']
          }
        ],
        links: [{ label: 'Clínicas veterinarias en Valencia', href: '/#/useful/clinics' }]
      },
      {
        id: 'procedure',
        title: 'Por qué la intervención suele ser más amplia en gatas',
        subsections: [
          {
            title: 'En las gatas se extirpan los ovarios',
            paragraphs: ['Con la gata bajo anestesia general, el cirujano accede a los órganos reproductores a través de la pared abdominal, a menudo mediante una pequeña incisión en el vientre. La vía de acceso depende de la técnica. En una ovariectomía se extirpan los dos ovarios. En una ovariohisterectomía también se retira el útero. Los óvulos están en los ovarios y no se extraen por separado. Al retirar los ovarios se interrumpen los celos y se evita la gestación. Puedes preguntar qué técnica utiliza tu clínica antes de la operación.']
          },
          {
            title: 'En los machos suelen bastar incisiones pequeñas',
            paragraphs: ['En una castración habitual se retiran los dos testículos mediante pequeñas incisiones en el escroto. Por lo general no se abre la cavidad abdominal. Es una intervención menos extensa, aunque también requiere anestesia, analgesia y vigilancia en casa. Si uno o ambos testículos no han descendido, puede ser necesario acceder por la ingle o el abdomen. En ese caso pueden cambiar el aspecto de la herida y el plazo de recuperación.']
          }
        ]
      },
      {
        id: 'preparation',
        title: 'Qué preguntar antes de salir de casa',
        paragraphs: ['Pide instrucciones por escrito sobre la última comida, el agua y su medicación habitual. Los horarios dependen de la edad, la salud y el plan anestésico. Si ha comido fuera del plazo indicado o ya le has dado un medicamento, avisa al llegar. Lleva la cartilla veterinaria y cuenta si tiene enfermedades crónicas, si ha reaccionado mal a una anestesia o si ha tenido síntomas recientes.',
          'Prepara un transportín que cierre bien, con un empapador limpio. Antes del alta, pregunta cuándo ofrecer agua y comida, cómo dar el analgésico recetado, qué protección necesita la herida y a qué número llamar fuera de horario. Apunta la fecha de revisión y confirma si tendrás que volver para quitar los puntos.'],
        links: [{ label: 'Transportín Yagu Gulliver Frida', productId: 'yagu-1128077-studio' }]
      },
      {
        id: 'recovery',
        title: 'Cuidados durante la recuperación',
        subsections: [
          {
            title: 'Las primeras horas tras la anestesia',
            paragraphs: ['Deja el transportín en el suelo de una habitación tranquila y prepara una zona de descanso donde no tenga que saltar. Mantenlo dentro de casa y evita que juegue de forma brusca con otros animales. Durante las primeras horas puede estar adormilado y comer menos. Debería ir recuperándose. Ofrécele la comida y los medicamentos según las instrucciones de alta. No le des analgésicos humanos por tu cuenta.']
          },
          {
            title: 'Body, collar y revisión de la incisión',
            paragraphs: ['Evita que se lama o muerda la herida hasta que el veterinario indique que puede prescindir de la protección. Al lamerse puede contaminar la herida o dañar los puntos. Para una incisión abdominal, la clínica puede recomendar un body posoperatorio o un collar isabelino. Un body puede dejar expuestas las incisiones del escroto. El equipo te dirá qué opción protege mejor la zona. Revisa la herida a diario, mantenla seca y no apliques pomadas o antisépticos por tu cuenta.',
              'La restricción de carreras y saltos suele durar entre 7 y 14 días. Si hay puntos externos que deben retirarse, con frecuencia se quitan a los 10-14 días. La pauta depende de la cirugía y de cómo evolucione. Aunque el segundo día ya quiera jugar, sigue las indicaciones de alta hasta la revisión o el permiso del veterinario.']
          },
          {
            title: 'Cuándo llamar a la clínica',
            paragraphs: ['Llama si se abre la incisión, aumentan la hinchazón o el enrojecimiento, o aparece mal olor o secreción. Consulta también si vomita repetidamente, está cada vez más decaído o no recupera el apetito en el plazo indicado. Si le cuesta respirar, se desmaya o el sangrado es abundante o no se detiene, busca atención veterinaria urgente.']
          }
        ]
      },
      {
        id: 'behavior',
        title: 'Qué puede cambiar en su comportamiento',
        paragraphs: ['La intervención afecta sobre todo a conductas que dependen de las hormonas sexuales. En las gatas cesan las vocalizaciones y la inquietud propias del celo. En los machos pueden disminuir el marcaje, los intentos de escaparse y las peleas por buscar pareja. Si el marcaje era un hábito aprendido o se debe al estrés, puede continuar. Su interés por jugar, su sociabilidad y su vínculo contigo suelen mantenerse. Antes del primer celo todavía no habrá mostrado conductas asociadas a ese periodo, pero operarla pronto no predice su carácter de adulta.',
          'Cuando se recupere, vigila cómo evoluciona su peso. Las necesidades de energía pueden bajar. Al comparar raciones, cuenta también las calorías de los premios. La elección de un alimento para el día a día se puede valorar por separado de la recuperación inmediata.'],
        links: [{ label: 'Cómo elegir comida para un gato esfinge', articleId: 'sphynx-food-label' }]
      }
    ],
    takeaway: {
      title: 'Qué apuntar antes del alta',
      items: ['¿Cuándo puede comer, beber y tomar la medicación prescrita?', '¿Cómo protejo la incisión y cuántos días tiene que evitar los saltos?', '¿Cuándo toca la revisión y a qué número llamo si empeora?']
    }
  }
};

export function neuteringPreview(language) {
  const article = copy[language];
  if (!article) return null;

  return {
    ...article,
    id: 'cat-neutering',
    cover: { src: '/media/journal/cat-recovery.webp', alt: article.coverAlt },
    relatedIds: ['travel', 'choosing-cat-food'],
    sources: sources.map(([ru, es, url]) => ({ url, label: language === 'es' ? es : ru }))
  };
}
