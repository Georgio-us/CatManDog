const entries = [
  {
    id: 'home', section: 'Hogar y seguridad', title: 'Un hogar cómodo para todos',
    summary: 'Pequeños cambios para que tu casa resulte cómoda para ti y segura para tu mascota',
    intro: 'Un buen hogar para una mascota rara vez empieza con una gran compra. Suele construirse con recorridos sencillos, lugares tranquilos y la posibilidad de elegir si quiere acercarse o estar sola. Recorre la casa a la altura de un gato o un perro. ¿Puede llegar al agua sin pasar por un pasillo ruidoso? ¿Dónde puede refugiarse si vienen visitas? ¿Qué ventanas quedan a su alcance? Responder a estas preguntas ayuda más que cambiar toda la casa de golpe.',
    sections: [
      { id: 'routes', title: 'Observa sus recorridos habituales', paragraphs: [
        'Fíjate en tu mascota durante un día normal. Un gato puede tener su ruta favorita hasta la ventana, un lugar elevado para dormir y un camino corto desde su cama hasta el agua. Un perro necesita llegar sin obstáculos a su zona de descanso y no tumbarse donde todo el mundo tenga que rodearlo o pasar por encima. Si el comedero está junto a la puerta de entrada y la cama al lado de un aparato ruidoso, los objetos pueden ser buenos, pero estar mal colocados.',
        'No obligues a un animal a usar un lugar solo porque queda bonito. Pon la cama donde ya le gusta descansar y muévela poco a poco si hace falta. Para un gato es especialmente valioso poder subir a un lugar alto o esconderse; para un perro, disponer de un rincón tranquilo donde niños y visitas no lo molesten. Una regla sencilla para toda la familia: cuando la mascota se retira a su sitio, se respeta su descanso.'
      ] },
      { id: 'resources', title: 'Distribuye los recursos importantes', paragraphs: [
        'La comida, el agua, el arenero y el descanso no deberían concentrarse en un rincón pequeño. Es mejor colocar el arenero en un lugar tranquilo y accesible, separado de los comederos. También conviene ofrecer agua donde el gato pueda beber sin sobresaltos; a algunos les resulta más cómodo que el recipiente no esté pegado a la pared. Si conviven varios animales, un único rincón puede generar competencia. Más puntos de agua y lugares de descanso les dan opciones.',
        'No hace falta comprar lo mismo para todas las habitaciones. A veces basta con mover un comedero que ya tienes o despejar el acceso al arenero. Observa no solo si usa un objeto, sino también si puede acercarse con tranquilidad. Un animal puede soportar una incomodidad durante años porque no tiene otra opción. Una buena señal es que llega al agua, la comida y su zona de descanso sin prisas ni necesidad de esquivar a otro animal.'
      ] },
      { id: 'safety', title: 'Revisa los riesgos fáciles de pasar por alto', paragraphs: [
        'Las ventanas abiertas y los balcones requieren una revisión específica. Una mosquitera corriente no equivale a una protección segura para un gato: importan la resistencia del material, la fijación en todo el perímetro y la ausencia de huecos. Las ventanas abatibles también son peligrosas porque el animal puede quedar atrapado en la abertura. Hasta que una solución esté instalada y revisada, no dejes ese acceso abierto sin supervisión. Incluso con una red en el balcón, vigila al gato y asegúrate de que puede volver al interior.',
        'Haz una segunda revisión de los productos de limpieza, los medicamentos, los cables, los hilos y las plantas. Guarda los productos químicos en un armario cerrado, comprueba el acceso a los cables y averigua si cada planta es segura para la especie de tu mascota. Si sospechas que ha ingerido una sustancia peligrosa o parte de un objeto, no esperes a que aparezcan síntomas: contacta con un veterinario. Este artículo no sustituye la atención profesional.'
      ] },
      { id: 'change', title: 'Cambia una cosa cada vez y observa', paragraphs: [
        'Si cambias a la vez los comederos, la arena y la cama, será difícil saber qué le gusta a tu mascota y qué le causa estrés. Empieza por un cambio sencillo, como mover el agua del pasillo a un lugar tranquilo. Dale unos días para acostumbrarse y observa si bebe con más facilidad. Después podrás pasar al siguiente cambio.',
        'Si en casa conviven un gato y un perro, puede ayudar que el gato tenga lugares a los que solo él llegue y que el perro disponga de su propio espacio de descanso. No se trata de separarlos estrictamente, sino de permitirles evitar el contacto cuando lo necesiten. La calidad de un hogar se aprecia menos por la cantidad de objetos que por la calma con la que los animales se mueven, comen, descansan y vuelven a ti.'
      ] }
    ],
    takeaway: { title: 'Qué revisar hoy', items: [
      '¿Tiene cada mascota un lugar tranquilo donde nadie la moleste?',
      '¿Puede llegar al agua y al arenero sin obstáculos ni estrés?',
      '¿Están protegidas las ventanas y el balcón a los que puede acceder?',
      '¿Están guardados los medicamentos, los productos de limpieza y los objetos pequeños peligrosos?'
    ] },
    sources: [
      { label: 'International Cat Care - distribución de recursos en casa', url: 'https://icatcare.org/resources/encouraging-your-cat-to-drink_caregiver_guide.pdf' },
      { label: 'Cats Protection - seguridad en casa y en el balcón', url: 'https://www.cats.org.uk/help-and-advice/caring-for-your-cat/home-and-environment/indoor-cats' },
      { label: 'ASPCA - sustancias domésticas y mascotas', url: 'https://www.aspca.org/pet-care/aspca-poison-control/poisonous-household-products' }
    ]
  },
  {
    id: 'play', section: 'Vida juntos', title: 'Jugar también es cuidar',
    summary: 'Por qué importa jugar juntos y cómo convertir el juego en una parte segura del día',
    intro: 'El juego no consiste en agotar a la mascota a cualquier precio. Le permite moverse, explorar, tomar decisiones y pasar tiempo contigo. Gatos y perros juegan de manera distinta, y tampoco existe una única forma de jugar dentro de cada especie. Un gato sigue fascinado una pluma; otro prefiere esconderse y dar un salto breve. Un perro disfruta tirando de una cuerda; otro se entretiene mucho más buscando un juguete escondido. Antes de comprar nada, observa qué despierta ya su interés.',
    sections: [
      { id: 'cat', title: 'Para el gato importa el desarrollo del juego', paragraphs: [
        'Una caña con plumas resulta más interesante cuando se mueve como una posible presa: aparece, desaparece tras una esquina, se detiene un momento y vuelve a moverse. No hace falta agitarla continuamente delante de su cara. Dale tiempo para observar, acechar, saltar y atraparla. Si nunca puede coger la presa, el interés puede convertirse en frustración.',
        'Las sesiones cortas también cuentan. Unos minutos de atención suelen ser más útiles que una larga maratón, sobre todo para un gato mayor o uno que se cansa pronto. Repite lo que funciona, pero cambia el ritmo, el lugar o el juguete. Una caja de cartón puede servir de escondite y una pelota, de excusa para una pequeña persecución. Los juguetes con cuerdas o piezas pequeñas deben usarse bajo supervisión y guardarse después fuera de su alcance.'
      ] },
      { id: 'dog', title: 'Ofrece al perro opciones, no solo carreras', paragraphs: [
        'Jugar con un perro no tiene por qué consistir en lanzarle una pelota sin parar. Puedes esconder un juguete adecuado en una habitación y animarlo a buscarlo, jugar con una cuerda o alternar tareas sencillas con pausas. A muchos perros les gusta precisamente ese ritmo compartido: propones una acción, esperas su respuesta y observas cuándo conviene parar. Elige el tamaño y la resistencia del juguete pensando en ese perro concreto, no solo en su raza.',
        'Para jugar a tirar de una cuerda ayudan unas reglas claras: el juego empieza con una invitación, las manos se mantienen lejos de la boca y cualquiera puede hacer una pausa. Si el perro se excita demasiado, baja el ritmo y ofrece una actividad más tranquila. Revisa después de cada uso los juguetes que suenan o tienen cuerdas o piezas desmontables. Retira los que estén dañados antes de que pueda romperlos y tragarse una parte.'
      ] },
      { id: 'signals', title: 'Presta atención a su respuesta', paragraphs: [
        'Un buen juego permite al animal participar o marcharse. Si el gato aparta la mirada y deja de seguir el juguete, o el perro pierde el interés o busca esconderse, no lo fuerces a continuar. A veces basta con cambiar el ritmo; otras, es mejor terminar y dejarlo descansar. La edad, la salud y sus costumbres también condicionan la actividad. Si tiene dolor o limitaciones de movimiento, consulta con un veterinario qué juegos le convienen.',
        'Jugar con las manos puede parecer cómodo, pero a menudo enseña al cachorro a morder a la persona en lugar de al juguete. Es mejor mantener desde el principio un límite claro: pasar tiempo contigo es divertido, pero la presa o el objeto del que tirar es un juguete. Así el juego resulta agradable para la mascota y para toda la familia.'
      ] },
      { id: 'routine', title: 'Incorpora el juego a la rutina', paragraphs: [
        'Elige un momento que ya se repita cada día: al volver del trabajo, antes del descanso nocturno o entre paseos. Prepara dos o tres juguetes y ofrécelos por turnos en vez de dejarlos siempre en el suelo. Así conservan el interés durante más tiempo. Al empezar bastan unos minutos y toda tu atención, sin teléfono ni otras tareas a la vez.',
        'Después de un momento activo, deja que el juego termine poco a poco. Permite que el gato atrape el juguete o que el perro suelte la cuerda y descanse. No es obligatorio acabar con un premio ni con una compra nueva. Lo valioso es el tiempo compartido: tu mascota sabe que durante el día habrá un momento solo para ella.'
      ] }
    ],
    takeaway: { title: 'Una comprobación rápida antes de jugar', items: [
      '¿Tiene el juguete el tamaño y el estado adecuados para tu mascota?',
      '¿Puede atraparlo o hacer una pausa cuando quiera?',
      '¿Has guardado después las cuerdas y los juguetes con piezas pequeñas?',
      '¿Le quedan ganas de volver a jugar mañana?'
    ] },
    sources: [
      { label: 'Cats Protection - cómo jugar con un gato', url: 'https://www.cats.org.uk/help-and-advice/cat-behaviour/cats-and-play' },
      { label: 'Blue Cross - juguetes y seguridad para perros', url: 'https://www.bluecross.org.uk/advice/dog/behaviour-and-training/five-best-puppy-and-dog-toys' }
    ]
  },
  {
    id: 'travel',
    section: 'Paseos y viajes',
    title: 'Viajar con tu mascota',
    summary: 'Cómo preparar un viaje con tu perro o gato: documentación, transportín, coche, tren, avión y qué consultar al veterinario si se marea',
    intro: 'Antes de comprar los billetes, averigua si el trayecto es adecuado para tu mascota, qué documentos necesitarás tanto a la ida como a la vuelta y cómo viajará el animal en cada tramo. Para un gato que lo pasa mal incluso camino de la clínica, quedarse en casa con alguien de confianza puede ser más tranquilo durante unas vacaciones cortas. Si vais a mudaros o a pasar una temporada fuera, empieza a preparar el viaje con tiempo, sobre todo si cruzas una frontera o es su primer vuelo.',
    dateModified: '2026-12-01',
    relatedIds: ['choosing-dog-harness', 'cat-water-intake'],
    sections: [
      { id: 'documents', title: 'Qué documentos revisar antes de reservar', paragraphs: [
        'Para un viaje habitual con tu perro o gato desde España a otro país de la UE, comprueba el pasaporte europeo para animales de compañía, el número de microchip y que la vacuna antirrábica esté en vigor. Para que la vacunación sea válida, el veterinario debe identificar al animal con el microchip antes de administrarla. Tras la primera vacuna normalmente hay que esperar al menos 21 días. Si la anterior ya había caducado al poner el refuerzo, hay que contar de nuevo el plazo de espera. Enseña el pasaporte al veterinario y dale la fecha de entrada, sobre todo si viajas con un cachorro o un gatito.',
        'Consulta los requisitos del destino y de los países de tránsito. Algunos destinos exigen a los perros un tratamiento contra el equinococo que debe quedar registrado. Lleva los documentos originales y guarda una copia que puedas consultar sin conexión.'
      ] },
      { id: 'eu-entry', title: 'Entrada en España desde fuera de la UE: plazos de vacunación y análisis', paragraphs: [
        'Estas condiciones se aplican si viajas con tu propio perro o gato sin fines comerciales. El veterinario comprueba el microchip antes de vacunar contra la rabia. El número del chip y los datos de la vacuna en vigor deben coincidir en la documentación. Si el país o territorio de procedencia figura en la lista vigente de la UE, puede no exigirse el análisis de anticuerpos. Revisa también los países de tránsito, que tienen condiciones específicas.',
        'Cuando se exige el análisis, deben pasar al menos 30 días entre la primera vacuna y la extracción de sangre. Con una pauta de vacunación válida e ininterrumpida, normalmente no es preciso esperar otros 30 días para extraer la muestra. El análisis se hace en un laboratorio autorizado y el resultado debe ser de al menos 0,5 UI/ml. Para una entrada ordinaria con certificado zoosanitario, entre la extracción de sangre y la expedición del certificado deben pasar al menos 90 días.',
        'Si el animal reside habitualmente en la UE y regresa tras un viaje, el plazo de 90 días no se aplica cuando el veterinario ha anotado en el pasaporte europeo un resultado favorable antes de la salida de la UE. Si las revacunaciones se hacen dentro del plazo de validez, no hay que repetir un análisis satisfactorio. Enseña al veterinario el pasaporte y el itinerario completo, incluida la vuelta.'
      ] },
      { id: 'entry-documents', title: 'Certificado zoosanitario, declaración y control en frontera', paragraphs: [
        'Para la entrada ordinaria desde un tercer país sin un pasaporte admitido, hace falta un certificado zoosanitario conforme al modelo de la UE. Lo expide un veterinario oficial del país de salida, o un veterinario autorizado con posterior validación de la autoridad competente. Para entrar en España se presenta al menos en castellano. Por regla general, hay 10 días desde la expedición hasta el primer control de entrada en la UE. Si viajas por mar, se añade la duración de la travesía.',
        'Prepara con el certificado una declaración firmada de desplazamiento no comercial y copias certificadas de los datos de identificación y vacunación. Si se exige el análisis, adjunta el informe del laboratorio. Para regresar de un viaje, el pasaporte europeo en vigor con las anotaciones correspondientes puede sustituir al certificado. Cuando corresponda pasar un control, entra por un Punto de Entrada de Viajeros autorizado en el primer país de la UE. Si entras directamente por España, declara la mascota en el control aduanero habilitado para que comprueben los papeles y lean el microchip.',
        'Para salir de España hacia un país fuera de la UE, consulta los requisitos del destino. Si exige un certificado veterinario de exportación, tu veterinario puede solicitarlo mediante el sistema español CEXGAN. Comprueba por separado la documentación para el regreso.'
      ] },
      { id: 'before', title: 'Cómo acostumbrar al animal al transportín', paragraphs: [
        'Deja el transportín abierto en casa con una manta conocida. Dale tiempo para acercarse, entrar y salir por su cuenta. Cuando se quede tranquilo dentro, prueba a cerrar la puerta brevemente. Más adelante, levanta el transportín y da unos pasos con él. Para empezar a practicar en coche, basta con un trayecto corto. Si el animal se agita o se resiste al cerrar la puerta, vuelve al paso anterior.',
        'Revisa el cierre, la ventilación y la base. El animal necesita espacio para ponerse de pie, darse la vuelta y tumbarse en una postura natural. Mide el transportín por fuera y pésalo con la mascota dentro. Tendrás esas cifras a mano al reservar: los límites del tren y del avión son distintos, y el bolso que utilizas a diario quizá no cumpla las condiciones del vuelo.'
      ] },
      { id: 'route', title: 'En coche, sujeción y paradas', paragraphs: [
        'Coloca al animal de forma que no se desplace libremente por el habitáculo ni interfiera con el conductor. Para un gato o un perro pequeño, elige un transportín para coche y fíjalo en los puntos indicados por el fabricante. La DGT recomienda comprobar que el sistema de sujeción ha superado pruebas de impacto. Para un perro más grande, utiliza un sistema diseñado para el coche, como una jaula de transporte anclada según sus instrucciones o un arnés de seguridad para automóvil. Guarda el arnés de paseo para las paradas.',
        'Ten a mano agua y un cuenco. Antes de abrir la puerta en una parada, ponle la correa al perro. Si necesitas cambiar el empapador o dejar que el gato salga, abre el transportín únicamente en un lugar cerrado y seguro. Evita dejar al animal solo en un coche aparcado: ni la sombra ni las ventanillas entreabiertas impiden que el interior se caliente demasiado.'
      ], links: [{ label: 'Cómo elegir un arnés de paseo para las paradas', articleId: 'choosing-dog-harness' }] },
      { id: 'carriers', title: 'En tren y en avión, qué confirmar con la compañía', paragraphs: [
        'Las condiciones de Renfe dependen del servicio y la tarifa. En muchos trenes, por ejemplo, admite mascotas de hasta 10 kg en un transportín cerrado de hasta 60 × 35 × 35 cm. Para perros de hasta 40 kg existe una opción con plazas limitadas en trayectos dentro de España. Consulta el tren exacto de ida y vuelta y cómo añadir la mascota al billete.',
        'Antes de volar, consulta si el animal puede viajar en cabina, el peso máximo con el transportín, sus dimensiones y dónde presentar la documentación. Por ejemplo, Iberia indica un máximo de 8 kg para cabina, incluido el transportín. En las conexiones, comprueba las condiciones de la compañía que opera cada vuelo. Si valoras la bodega, revisa las restricciones por raza y temperatura. Si tu perro o gato tiene el hocico corto, habla con el veterinario sobre el riesgo de problemas respiratorios durante el traslado.'
      ] },
      { id: 'medication', title: 'Mareo, ansiedad y tranquilizantes', paragraphs: [
        'Si tu mascota traga saliva repetidamente, babea o vomita, explica al veterinario cuándo aparecen los síntomas. Puede que tu perro tiemble nada más acercarse al coche aparcado y que las náuseas empiecen una vez en marcha. El mareo y la ansiedad pueden coincidir. Según la causa, el veterinario puede proponer un tratamiento contra las náuseas o valorar medicación para la ansiedad si la adaptación gradual resulta insuficiente.',
        'Evita los somníferos de uso humano y los medicamentos prescritos para otro animal. Si tu veterinario receta algo, pregunta si conviene probarlo en casa antes de viajar, cómo combinarlo con la medicación habitual y qué hacer si aparece una reacción adversa. La IATA desaconseja usar sedantes y tranquilizantes en el avión tanto en cabina como en bodega. Si el animal lleva muy mal los trayectos sin medicación, habla con el veterinario sobre otras rutas o medios de transporte antes de reservar.'
      ] },
      { id: 'bag', title: 'Qué llevar a mano', paragraphs: [
        'Separa lo que puedas necesitar durante una parada: agua, cuenco, correa, bolsas, toallitas y un empapador de repuesto. Guarda en el equipaje su comida habitual, una manta y sus medicamentos, con margen por si hay retrasos. Si sigue una dieta veterinaria o tiene horarios especiales de alimentación, consúltalos antes de salir. Guarda el teléfono de su veterinario y el de una clínica de urgencias próxima al alojamiento.'
      ], links: [{ label: 'Cómo saber si tu gato bebe suficiente agua', articleId: 'cat-water-intake' }] },
      { id: 'day', title: 'El día del viaje, revisa la identificación y los cierres', paragraphs: [
        'Comprueba el teléfono de la placa del perro y el contacto que figura en el registro del microchip. Durante el embarque, mantén cerrado el transportín. Si en el control de seguridad te piden que saques al gato, consulta de antemano si puedes hacerlo en una sala cerrada. Ante un retraso, busca un lugar tranquilo donde puedas observar al animal y ofrecerle agua sin riesgo de que se escape.'
      ] },
      { id: 'arrival', title: 'Las primeras horas al llegar', paragraphs: [
        'Para el gato, prepara una habitación con las ventanas cerradas, agua, arenero y su manta. Abre el transportín y deja que salga por su cuenta. Con el perro, da primero un paseo corto con correa y ofrécele agua. Si después del viaje notas dificultad para respirar, debilidad intensa o vómitos repetidos, contacta con una clínica veterinaria.'
      ] },
    ],
    takeaway: { title: 'Lista de comprobación antes de viajar', items: [
      'Microchip y vacuna antirrábica en vigor comprobados en la documentación',
      'Pasaporte o certificado, declaración, análisis si se exige y punto de entrada comprobados',
      'Plaza para la mascota confirmada en todos los tramos y transportín medido y pesado',
      'Mascota acostumbrada al transportín o al sistema de retención del coche',
      'Agua, comida, empapadores, correa y medicación prescrita a mano',
      'Dirección del alojamiento y teléfono de urgencias veterinarias guardados'
    ] },
    sources: [
      { label: 'Your Europe - documentación y requisitos para viajar por la UE', url: 'https://europa.eu/youreurope/citizens/travel/carry/pets-and-other-animals/index_es.htm' },
      { label: 'Ministerio de Agricultura (MAPA) - entrada, regreso, modelos y puntos de control', url: 'https://www.mapa.gob.es/es/ganaderia/temas/comercio-exterior-ganadero/desplazamiento-animales-compania/viajar-perros-gatos-hurones' },
      { label: 'Comisión Europea - entrada desde terceros países, plazos y certificado', url: 'https://food.ec.europa.eu/animals/live-animal-movements/dogs-cats-and-ferrets/bringing-pet-eu-non-eu-country_en' },
      { label: 'International Cat Care - preparar al gato y elegir transportín', url: 'https://icatcare.org/resources/cat-carer-guide-taking-your-cat-to-the-veterinary-clinic-.pdf' },
      { label: 'DGT - sistemas de retención y seguridad en el coche', url: 'https://www.dgt.es/comunicacion/noticias/20250606-pasajeros-de-cuatro-patas/' },
      { label: 'Renfe - condiciones para viajar con animales', url: 'https://www.renfe.com/es/es/viajar/informacion-util/mascotas' },
      { label: 'Iberia - requisitos de cabina y bodega', url: 'https://www.iberia.com/es/viajar-con-iberia/animales/?market=ES' },
      { label: 'IATA - preparación del vuelo y uso de sedantes', url: 'https://www.iata.org/en/youandiata/travelers/traveling-with-pets' },
      { label: 'VCA - mareo en gatos', url: 'https://vcahospitals.com/know-your-pet/motion-sickness-in-cats' },
      { label: 'VCA - ansiedad y mareo en perros', url: 'https://vcahospitals.com/know-your-pet/dog-behavior-and-training---traveling---air-and-car-travel' },
      { label: 'AVMA - viajar con perros y gatos', url: 'https://avma.org/resources-tools/pet-owners/petcare/traveling-your-pet-faq' }
    ]
  }
];

const wordCount = article => [article.title, article.summary, article.intro,
  ...article.sections.flatMap(section => [section.title, ...section.paragraphs]),
  ...article.takeaway.items].join(' ').trim().split(/\s+/u).length;

export const articlesEs = entries.map(article => ({ ...article, wordCount: wordCount(article),
  time: `${Math.max(1, Math.ceil(wordCount(article) / 160))} min de lectura` }));
