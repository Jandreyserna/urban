'use strict';

const { Category } = require('../../domain/category');
const { News, NEWS_STATUS } = require('../../domain/news');

const CATEGORIES = [
  { name: 'Actualidad', color: '#5B4BA0', emoji: '📰' },
  { name: 'Pereira y la región', color: '#D7323F', emoji: '🏙️' },
  { name: 'Farándula', color: '#E0408A', emoji: '⭐' },
  { name: 'Deportes', color: '#1F9D55', emoji: '⚽' },
  { name: 'Tecnología', color: '#2D7FF9', emoji: '💻' },
  { name: 'Virales', color: '#F28C28', emoji: '🔥' },
  { name: 'Opinión', color: '#7A4A2B', emoji: '💬' },
  { name: 'Curiosidades', color: '#0FA3A3', emoji: '🤯' },
];

/** Noticias de ejemplo (ficticias) para que el portal no arranque vacío. */
const DEMO_NEWS = [
  {
    category: 'pereira-y-la-region',
    daysAgo: 0,
    featured: true,
    title: 'Pereira amanece con sol, lluvia y sol otra vez: el clima más indeciso del Eje',
    summary: 'Los pereiranos ya no preguntan si va a llover, preguntan cuántas veces. Así se vivió una mañana con tres estaciones en dos horas.',
  },
  {
    category: 'virales',
    daysAgo: 0,
    featured: true,
    title: 'El perro que se subió al bus y se bajó en su parada: la historia que enamoró a las redes',
    summary: 'Un video grabado por una pasajera muestra a un perrito que, según los conductores, toma la misma ruta todos los días.',
  },
  {
    category: 'deportes',
    daysAgo: 1,
    featured: false,
    title: 'Hinchada matecaña prepara el trapo más grande de su historia',
    summary: 'Cientos de voluntarios se reúnen cada fin de semana para coser, pintar y ensayar el despliegue para el próximo clásico.',
  },
  {
    category: 'tecnologia',
    daysAgo: 1,
    featured: false,
    title: 'Jóvenes de la región crean una app para encontrar el mejor tinto cerca de ti',
    summary: 'La idea nació en una cafetería del centro y ya tiene mapa, calificaciones y un ranking semanal de tintos.',
  },
  {
    category: 'farandula',
    daysAgo: 2,
    featured: false,
    title: 'Artista local graba videoclip en pleno centro y paraliza la Plaza de Bolívar',
    summary: 'Curiosos, vendedores y hasta palomas terminaron haciendo parte de la grabación, que se estrena este mes.',
  },
  {
    category: 'curiosidades',
    daysAgo: 3,
    featured: false,
    title: '¿Por qué en Pereira todo queda "ahí mismito"? Lo explicamos',
    summary: 'Hicimos el experimento: medimos cuánto es realmente "ahí mismito" según cinco pereiranos distintos.',
  },
  {
    category: 'opinion',
    daysAgo: 4,
    featured: false,
    title: 'Columna: el arte de pedir "una cervecita" y quedarse hasta el cierre',
    summary: 'Una reflexión jocosa sobre la cultura del parche, las promesas de "ya me voy" y la amistad en el Eje Cafetero.',
  },
  {
    category: 'actualidad',
    daysAgo: 5,
    featured: false,
    title: 'Así funcionará El Urbano: noticias de la gente, para la gente',
    summary: 'Te contamos cómo puedes enviarnos tus historias, qué tipo de contenido verás aquí y quiénes están detrás del medio.',
  },
];

const DEMO_BODY = (summary) =>
  [
    summary,
    'Esta es una noticia de demostración generada automáticamente para que puedas ver cómo luce el portal de El Urbano. Los editores podrán reemplazarla desde el panel editorial.',
    'En El Urbano creemos que la información también puede contarse con humor, cercanía y lenguaje de barrio, sin perder el rigor. Por eso cada historia pasa por un editor antes de publicarse.',
    '¿Tienes una historia que contar? Muy pronto podrás enviarla directamente desde la plataforma.',
  ].join('\n\n');

async function seedDemoData({ categoryRepository, newsRepository, logger, config }) {
  if ((await categoryRepository.count()) === 0) {
    for (const data of CATEGORIES) await categoryRepository.create(Category.create(data));
    logger.info(`Categorías iniciales creadas: ${CATEGORIES.length}`);
  }

  if (!config.seedDemoData || (await newsRepository.count()) > 0) return;

  const categories = await categoryRepository.listWithCounts();
  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const author = { id: '00000000-0000-0000-0000-000000000000', name: 'Redacción El Urbano' };

  for (const item of DEMO_NEWS) {
    const news = News.create({
      title: item.title,
      summary: item.summary,
      body: DEMO_BODY(item.summary),
      categoryId: bySlug[item.category].id,
      featured: item.featured,
      status: NEWS_STATUS.PUBLISHED,
      author,
    });
    news.publishedAt = new Date(Date.now() - item.daysAgo * 24 * 60 * 60 * 1000 - Math.random() * 3 * 60 * 60 * 1000);
    await newsRepository.save(news);
  }
  logger.info(`Noticias de demostración creadas: ${DEMO_NEWS.length}`);
}

module.exports = { seedDemoData };
