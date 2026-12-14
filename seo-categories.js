// Release category pages once their linked assortment has passed the SEO audit.
export const seoCategories = [
  {
    path: '/catalogo/gatos/pienso-seco', pet: 'cat', group: 'dry-food',
    indexable: true,
    title: 'Pienso seco para gatos',
    description: 'Compara pienso seco para gatitos, gatos adultos y esterilizados por receta y tamaño de bolsa. Pide online con entrega en Valencia y toda España.',
    intro: 'Empieza por la edad de tu gato y revisa para quién está indicada cada receta. En las fichas puedes comparar ingredientes, tamaños de bolsa y precios.'
  },
  {
    path: '/catalogo/gatos/comida-humeda', pet: 'cat', group: 'wet-food',
    indexable: true,
    title: 'Comida húmeda para gatos',
    description: 'Encuentra patés, trozos en salsa y recetas en gelatina para gatos. Compara formatos y pide online con entrega en Valencia y toda España.',
    intro: 'Elige entre patés, trozos en salsa y recetas en gelatina. Consulta el peso de cada porción y si el alimento es completo o complementario.'
  },
  {
    path: '/catalogo/gatos/premios', pet: 'cat', group: 'treats',
    indexable: true,
    title: 'Premios para gatos',
    description: 'Compara premios cremosos, bocaditos y snacks liofilizados para gatos. Encuentra Churu, Catit Creamy, Kit Cat y más.',
    intro: 'Elige premios cremosos para dar con la mano, bocaditos para sesiones de juego o snacks liofilizados. Compara los ingredientes y el tamaño de cada envase'
  },
  {
    path: '/catalogo/gatos/arena', pet: 'cat', group: 'litter',
    indexable: true,
    title: 'Arena para gatos',
    description: 'Compara arena aglomerante, absorbente y vegetal para gatos. Consulta materiales, tamaños de bolsa y opciones de entrega en València.',
    intro: 'Encuentra arena de bentonita o vegetal, incluidas opciones de tofu, y compara el volumen de cada bolsa. Elige según el material que usa tu gato y cómo prefieres limpiar el arenero.'
  },
  {
    path: '/catalogo/gatos/areneros', pet: 'cat', group: 'trays',
    indexable: true,
    title: 'Areneros para gatos',
    description: 'Compara areneros abiertos, cerrados y automáticos para gatos, además de palas y accesorios. Consulta las medidas y la disponibilidad de cada modelo.',
    intro: 'Antes de elegir, mide el espacio y comprueba la altura de entrada y las dimensiones interiores. Aquí puedes comparar areneros y encontrar palas o protectores para el modelo que usas.'
  },
  {
    path: '/catalogo/perros/cuidado', pet: 'dog', group: 'care',
    indexable: true,
    title: 'Higiene y cuidado para perros',
    description: 'Elige champú para cachorros, champú con acondicionador, spray desenredante o espuma para limpiar las patas de tu perro después del paseo',
    intro: 'Para el baño tienes un champú suave para cachorros y otro con acondicionador. Antes del cepillado puedes aplicar el spray sin aclarado. Para quitar la suciedad de las patas al volver a casa, usa la espuma con cepillo integrado.'
  },
  {
    path: '/catalogo/perros/pienso-seco', pet: 'dog', group: 'dry-food',
    indexable: true,
    title: 'Pienso seco para perros',
    description: 'Compara pienso seco para cachorros y perros adultos de distintos tamaños. Consulta pesos, recetas y precios con entrega en Valencia y toda España.',
    intro: 'Empieza por la edad y el tamaño de tu perro. Abre cada ficha para comparar la receta y los tamaños de bolsa.'
  },
  {
    path: '/catalogo/perros/premios', pet: 'dog', group: 'treats',
    indexable: true,
    title: 'Premios para perros',
    description: 'Descubre los premios Churu para perros: tubos cremosos de pollo, atún, salmón o queso y bocaditos con relleno suave',
    intro: 'Compara sabores, ingredientes y formatos de Churu DOG. Hay tubos cremosos de 14 o 20 g y bocaditos blandos en porciones individuales'
  }
];

export const seoCategoryForPath = pathname => seoCategories.find(category => category.path === pathname) || null;
export const seoCategoryPath = (pet, group) => seoCategories.find(category => category.pet === pet && category.group === group)?.path || null;
