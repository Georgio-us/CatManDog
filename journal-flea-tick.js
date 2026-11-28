const media = '/media/journal';
const sources = [
  ['ESCCAP España - контроль блох и клещей у собак и кошек', 'ESCCAP España - control de ectoparásitos en perros y gatos', 'https://www.esccap.es/guias-esccap/guia-no3-control-de-ectoparasitos-en-perros-y-gatos/'],
  ['ESCCAP - рекомендации владельцам по защите от паразитов', 'ESCCAP - recomendaciones para proteger a los animales de compañía', 'https://www.esccap.org/uploads/docs/zeaqazlq_0797_ESCCAP_General_Recommendations_ES_v2.pdf'],
  ['VCA - признаки блох и проба с влажной салфеткой', 'VCA - cómo reconocer pulgas y sus heces', 'https://vcahospitals.com/pediatric/kitten/health-wellness/how-to-spot-fleas-and-flea-dirt-on-cats'],
  ['VCA - контроль блох дома', 'VCA - control de pulgas en casa', 'https://vcahospitals.com/know-your-pet/flea-control-in-cats'],
  ['CDC - где искать клещей после прогулки', 'CDC - dónde buscar garrapatas tras el paseo', 'https://www.cdc.gov/ticks/prevention/preventing-ticks-on-pets.html'],
  ['VCA - снятие клеща у кошки', 'VCA - cómo retirar una garrapata de un gato', 'https://vcahospitals.com/know-your-pet/ticks-in-cats'],
  ['AEMPS - токсичность перметрина для кошек', 'AEMPS - toxicidad de la permetrina en gatos', 'https://www.aemps.gob.es/informa/notasinformativas/medicamentosveterinarios-1/seguridad-2/2004/ni-permetrina/'],
  ['CIMA Vet - пример инструкции с ограничениями для дома с кошкой', 'CIMA Vet - ejemplo de prospecto con precauciones si hay gatos en casa', 'https://cimavet.aemps.es/cimavet/pdfs/es/ft/1556%20ESP/FT_1556%20ESP.pdf']
];

const copy = {
  ru: {
    section: 'Здоровье',
    title: 'Блохи и клещи у кошек и собак',
    summary: 'Как осматривать питомца, что делать с блохами дома и как выбрать безопасную защиту',
    intro: 'После прогулки вы нащупали у собаки бугорок за ухом, а домашняя кошка вдруг начала вылизывать спину у хвоста. Проверять эти ситуации стоит по-разному. Клеща обычно ищут на коже, а при блохах нужно осмотреть ещё и места, где питомцы спят. Разберём, что можно сделать дома, когда звонить в клинику и о чём спросить ветеринара.',
    coverAlt: 'Хозяин осматривает шерсть за ухом собаки после прогулки',
    sections: [
      {
        id: 'local-risk',
        title: 'Как оценить риск для питомца',
        paragraphs: [
          'Риск зависит от маршрута и образа жизни. У собаки, которая ходит через траву и кусты, бывает за городом или в передержке, больше возможностей встретить клеща, чем у кошки, которая живёт одна в квартире. Для ветеринара важно, гуляете ли вы только по тротуару или собака регулярно заходит в траву и кусты. Упомяните и поездки за город, и контакты с другими животными.',
          'В мягком климате не стоит считать зиму гарантированной паузой. ESCCAP указывает, что риск заражения блохами сохраняется круглый год, а для части животных в регионах с мягким климатом защита от клещей может понадобиться и зимой. Обсудите с ветеринаром, нужна ли питомцу круглогодичная защита. Отдельно спросите о защите от москитов-флеботомусов: у средства от блох и клещей такого действия может не быть.',
          'Кошка без выгула тоже может встретиться с блохами, например если дома живёт гуляющая собака, приехал новый питомец или блохи уже успели отложить яйца в квартире. У домашней кошки без контактов риск обычно ниже. Сообщите ветеринару, бывают ли передержки, поездки и новые животные. Так проще решить, нужна ли регулярная профилактика именно ей.'
        ],
        links: [{ label: 'Как подготовиться к поездке с питомцем', articleId: 'travel' }]
      },
      {
        id: 'fleas',
        title: 'Как заметить блох у кошки или собаки',
        paragraphs: [
          'Посмотрите у основания хвоста, на пояснице и в местах, где питомец часто вылизывается или чешется. Раздвиньте шерсть или воспользуйтесь частым гребнем. Живая блоха быстро движется, поэтому иногда проще найти тёмные крупинки. Перенесите несколько крупинок на влажную белую салфетку. Рыжевато-коричневый след вокруг них может указывать на блошиные выделения, в которых есть переваренная кровь.',
          'Зуд бывает и по другим причинам. Кошка может вылизывать блох так тщательно, что вы их не увидите, а проплешины или корочки останутся. Если зуд повторяется, появились расчёсы либо питомец не даёт трогать кожу, запишитесь на осмотр. Фото кожи и находок на гребне поможет описать, что вы заметили.'
        ],
        photo: {
          src: media + '/checking-cat-for-fleas.webp',
          alt: 'Хозяин проводит частым гребнем по шерсти кошки у основания хвоста',
          caption: 'Частым гребнем проще проверить шерсть у основания хвоста'
        }
      },
      {
        id: 'home-cleaning',
        title: 'Что делать дома, если нашли блох',
        paragraphs: [
          'Составьте с ветеринаром план для всех кошек и собак, которые живут вместе. Каждому подбирают подходящее средство. Даже если чешется один питомец, у остальных тоже стоит проверить шерсть. Стирайте съёмные чехлы, пледы и подстилки по инструкции к ткани. Пылесосьте ковры, швы дивана и участки у плинтусов, особенно там, где животные чаще всего лежат.',
          'Взрослые блохи находятся на животном, а яйца, личинки и куколки могут оставаться в окружающей среде. Поэтому после первой обработки в течение нескольких недель ещё могут появляться блохи. Продолжайте назначенную защиту и уборку, уточняйте у ветеринара необходимость обработки помещения. Не добавляйте вторую пипетку или домашние средства просто потому, что увидели новую блоху.'
        ]
      },
      {
        id: 'ticks',
        title: 'Как осмотреть питомца после прогулки',
        subsections: [
          {
            title: 'Где искать',
            paragraphs: ['При хорошем свете проверьте края ушей и шерсть за ними, шею под ошейником и шлейкой, подмышки, пах, область вокруг хвоста и промежутки между пальцами. Проведите пальцами против шерсти и осторожно раздвиньте её там, где почувствовали бугорок. После прогулки по траве осмотрите собаку сразу. Гуляющую кошку можно проверять, когда она спокойно вернулась домой. Если сомневаетесь, клещ это или складка кожи, попросите клинику помочь с определением.']
          },
          {
            title: 'Если клещ присосался',
            paragraphs: ['Клеща лучше снять как можно скорее. Если питомец спокоен, наденьте перчатки и тонким пинцетом захватите клеща у самой кожи, не сдавливая его тело. Потяните ровно вверх без рывков. Если пользуетесь специальным крючком, следуйте инструкции к нему. Масло, спирт и нагрев для снятия клеща не нужны. Если он расположен у глаза или глубоко в ухе, либо животное сопротивляется, обратитесь в клинику.',
              'После снятия вымойте руки, запишите дату и по возможности сфотографируйте клеща. Если в следующие дни или недели появятся вялость, отказ от еды, хромота или другие необычные симптомы, свяжитесь с ветеринаром и упомяните укус.']
          }
        ]
      },
      {
        id: 'safe-prevention',
        title: 'Почему у кошки и собаки разные средства',
        paragraphs: [
          'При выборе защиты важны вид, возраст и вес животного, болезни, принимаемые лекарства и то, против каких паразитов нужна защита. У разных средств отличаются сроки действия и правила применения. Взвесьте питомца, запишите название и дату последней обработки и покажите их врачу. Если пропустили обработку или недавно сменили средство, уточните, как продолжить.',
          'Некоторые собачьи капли содержат перметрин, который может вызвать тяжёлое отравление у кошки. Не делите собачью пипетку между животными. Если ветеринар подобрал собаке средство с перметрином, соблюдайте инструкцию по раздельному содержанию после нанесения. Для ряда пипеток контакт исключают до высыхания обработанного участка и следят, чтобы кошка его не вылизывала.',
          'Если на кошку случайно нанесли собачий препарат или она вылизала обработанную собаку, сразу звоните в ветеринарную клинику, даже если симптомов пока нет. Держите под рукой упаковку или фото состава. Дрожь, нарушение координации, обильное слюнотечение или судороги требуют экстренной помощи.'
        ],
        links: [{ label: 'Ветеринарные клиники Валенсии', href: '/#/useful/clinics' }]
      }
    ],
    takeaway: {
      title: 'Что записать для ветеринара',
      items: ['Вес питомца, название средства и дату последней обработки', 'Где питомец гулял и когда заметили паразита или зуд', 'Какие животные живут вместе и контактировали ли они после обработки']
    }
  },
  es: {
    section: 'Salud',
    title: 'Pulgas y garrapatas en gatos y perros',
    summary: 'Cómo revisar a tu animal, qué hacer si aparecen pulgas en casa y cómo elegir una protección segura',
    intro: 'Al volver del paseo, notas un bultito detrás de la oreja del perro. Otro día, tu gata de interior empieza a lamerse mucho cerca de la cola. Cada situación requiere una revisión distinta. Busca las garrapatas en la piel. Si sospechas que hay pulgas, revisa también dónde duermen tus animales. Aquí repasamos qué puedes hacer en casa y cuándo conviene llamar a la clínica.',
    coverAlt: 'Una persona revisa el pelo detrás de la oreja del perro después del paseo',
    sections: [
      {
        id: 'local-risk',
        title: 'Cómo valorar el riesgo para tu animal',
        paragraphs: [
          'El riesgo depende de los recorridos y la rutina. Un perro que cruza zonas de hierba y arbustos, sale al campo o pasa tiempo en una residencia tiene más ocasiones de encontrarse con una garrapata que un gato que vive solo en un piso. Cuéntale al veterinario si vuestro paseo suele ser por la acera o si el perro se mete en la hierba y los arbustos. Menciona también las salidas al campo y el contacto con otros animales.',
          'En un clima templado, el invierno no garantiza una pausa. ESCCAP indica que el riesgo de pulgas puede mantenerse durante todo el año y que algunos animales también pueden necesitar protección frente a garrapatas en invierno. Pregunta al veterinario si tu animal necesita protección durante todo el año. Si tu perro necesita protección frente a flebótomos, consúltalo aparte: comprueba contra qué parásitos actúa cada producto.',
          'Un gato que vive dentro de casa también puede tener pulgas. El riesgo cambia si convive con un perro que sale, llega otro animal o ya hay fases de pulga en la vivienda. Suele ser menor en un gato de interior sin contacto con otros animales. Si hay viajes, estancias en residencias o nuevas incorporaciones a casa, cuéntaselo al veterinario para decidir si necesita prevención regular.'
        ],
        links: [{ label: 'Cómo preparar un viaje con tu mascota', articleId: 'travel' }]
      },
      {
        id: 'fleas',
        title: 'Cómo reconocer una posible infestación por pulgas',
        paragraphs: [
          'Revisa la base de la cola, el lomo y las zonas donde tu perro o gato se rasca o se lame a menudo. Separa el pelo o usa un peine fino. Las pulgas vivas se mueven rápido y, a veces, es más fácil detectar pequeños puntos oscuros. Pon algunos sobre un papel blanco humedecido. Si dejan un halo marrón rojizo, podrían ser heces de pulga que contienen sangre digerida.',
          'El picor tiene otras causas posibles. Un gato puede retirar pulgas al acicalarse y aun así presentar costras o zonas con menos pelo. Si el picor persiste, ves heridas o no se deja tocar, pide una revisión. Una foto de la piel o de lo que has encontrado en el peine puede ayudar en la consulta.'
        ],
        photo: {
          src: media + '/checking-cat-for-fleas.webp',
          alt: 'Una persona pasa un peine fino por el pelo de un gato cerca de la base de la cola',
          caption: 'Un peine fino permite revisar mejor el pelo cerca de la cola'
        }
      },
      {
        id: 'home-cleaning',
        title: 'Qué hacer en casa si encuentras pulgas',
        paragraphs: [
          'Acuerda con el veterinario un plan para todos los perros y gatos que conviven. Cada animal necesita un producto adecuado. Aunque solo uno se rasque, revisa también a los demás. Lava fundas, mantas y camas según las instrucciones del tejido. Aspira las alfombras, las costuras del sofá y los rodapiés, en especial cerca de sus lugares de descanso.',
          'Las pulgas adultas están en el animal, mientras que los huevos, las larvas y las pupas pueden quedar en el entorno. Por eso todavía pueden aparecer pulgas durante varias semanas después del primer tratamiento. Mantén la pauta y la limpieza, y pregunta a tu veterinario si hace falta tratar también la vivienda. Evita usar otra pipeta o un remedio casero por haber visto una pulga más.'
        ]
      },
      {
        id: 'ticks',
        title: 'Cómo revisar a tu animal después del paseo',
        subsections: [
          {
            title: 'Dónde buscar',
            paragraphs: ['Con buena luz, revisa el borde de las orejas y la zona de detrás, el cuello bajo el collar o arnés, las axilas, las ingles, la base de la cola y los espacios entre los dedos. Pasa la mano a contrapelo y separa el pelo con cuidado donde notes un bulto. Revisa al perro al volver de un paseo por hierba y al gato con acceso al exterior cuando esté tranquilo. Si no sabes si lo que ves es una garrapata o un pliegue de piel, pide ayuda a la clínica.']
          },
          {
            title: 'Si encuentras una garrapata adherida',
            paragraphs: ['Conviene retirarla cuanto antes. Si el animal está tranquilo, ponte guantes y sujeta la garrapata con unas pinzas finas lo más cerca posible de la piel sin apretarle el cuerpo. Tira recto hacia arriba de forma continua. Si usas un gancho específico, sigue sus instrucciones. Evita usar aceite, alcohol o calor para desprenderla. Si está junto al ojo, dentro del oído o el animal no se deja, acude a la clínica.',
              'Lávate las manos, apunta la fecha y, si puedes, haz una foto. Si en los días o semanas siguientes aparecen decaimiento, falta de apetito, cojera o algún otro cambio, llama a la clínica y menciona la picadura.']
          }
        ]
      },
      {
        id: 'safe-prevention',
        title: 'Por qué perros y gatos necesitan productos distintos',
        paragraphs: [
          'Para elegir protección, importan la especie, la edad, el peso, los problemas de salud, los demás medicamentos y los parásitos a los que está expuesto el animal. Los productos tienen instrucciones y periodos de eficacia diferentes. Pésalo y anota qué producto usaste y en qué fecha. Si se te ha pasado una aplicación o has cambiado de producto recientemente, consulta cómo continuar.',
          'Algunas pipetas para perros contienen permetrina, que puede causar una intoxicación grave en gatos. No repartas una pipeta para perros entre animales. Si tu perro usa un producto con permetrina, sigue el prospecto para mantener a ambos separados después de aplicarlo. En algunas pipetas hay que evitar el contacto hasta que se seque la zona e impedir que el gato lama el punto de aplicación.',
          'Si has aplicado un producto de perro a un gato o el gato ha lamido a un perro recién tratado, llama inmediatamente a la clínica, aunque todavía no veas síntomas. Ten el envase o una foto de la composición a mano. Los temblores, la descoordinación, el babeo intenso o las convulsiones requieren atención urgente.'
        ],
        links: [{ label: 'Clínicas veterinarias en Valencia', href: '/#/useful/clinics' }]
      }
    ],
    takeaway: {
      title: 'Qué apuntar para la consulta',
      items: ['Peso del animal, nombre del producto y fecha de la última aplicación', 'Dónde ha estado y cuándo viste el parásito o el picor', 'Qué animales conviven y si han tenido contacto después del tratamiento']
    }
  }
};

export function fleaTickPreview(language) {
  const article = copy[language];
  return {
    ...article,
    id: 'flea-tick-valencia',
    cover: { src: media + '/checking-dog-for-ticks.webp', alt: article.coverAlt },
    relatedIds: ['choosing-dog-harness', 'travel'],
    sources: sources.map(([ru, es, url]) => ({ url, label: language === 'es' ? es : ru }))
  };
}
