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
    title: 'Arena para gatos',
    description: 'Compara tipos de arena para gatos, materiales y formatos en el catálogo de CatManDog',
    intro: 'Explora materiales y formatos de arena para encontrar una opción cómoda para tu gato y para tu casa'
  },
  {
    path: '/catalogo/gatos/areneros', pet: 'cat', group: 'trays',
    title: 'Areneros para gatos',
    description: 'Explora areneros para gatos: modelos abiertos, cerrados y automáticos en CatManDog',
    intro: 'Compara areneros abiertos, cerrados y automáticos según el espacio y las costumbres de tu gato'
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
