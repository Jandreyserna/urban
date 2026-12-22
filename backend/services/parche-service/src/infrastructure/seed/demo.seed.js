'use strict';

const { Place } = require('../../domain/place');
const { ParcheEvent } = require('../../domain/event');
const { EntertainmentContent } = require('../../domain/content');

const SYSTEM = { id: 'system', name: 'Parche Pereirano' };
const DAY = 24 * 60 * 60 * 1000;

/**
 * Datos de demostración. Las coordenadas son aproximadas y solo sirven para ver el mapa funcionando.
 */
const PLACES = [
  {
    name: 'Plaza de Bolívar de Pereira',
    category: 'CULTURA',
    address: 'Centro de Pereira',
    location: { lat: 4.8143, lng: -75.6946 },
    description: 'El corazón del centro pereirano: punto de encuentro, historia y la icónica escultura del Bolívar Desnudo.',
  },
  {
    name: 'Parque El Lago Uribe Uribe',
    category: 'PARQUE',
    address: 'Centro de Pereira',
    location: { lat: 4.8121, lng: -75.6969 },
    description: 'Un respiro verde en pleno centro, ideal para caminar, tomar fotos y descansar un rato.',
  },
  {
    name: 'Viaducto César Gaviria Trujillo',
    category: 'MIRADOR',
    address: 'Entre Pereira y Dosquebradas',
    location: { lat: 4.8195, lng: -75.6915 },
    description: 'El puente que une a Pereira con Dosquebradas; de noche se ilumina y regala una gran vista de la ciudad.',
  },
  {
    name: 'Bioparque Ukumarí',
    category: 'NATURALEZA',
    address: 'Vía Cerritos, Pereira',
    location: { lat: 4.8043, lng: -75.7757 },
    description: 'Parque temático de fauna y flora para ir en familia y aprender sobre la biodiversidad.',
  },
  {
    name: 'Termales de Santa Rosa de Cabal',
    category: 'TERMALES',
    municipality: 'Santa Rosa de Cabal',
    location: { lat: 4.8822, lng: -75.5553 },
    description: 'Aguas termales rodeadas de montaña y cascadas, a pocos minutos de Pereira.',
  },
  {
    name: 'Parque Regional Natural Ucumarí',
    category: 'AVENTURA',
    municipality: 'Pereira (zona rural)',
    location: { lat: 4.7333, lng: -75.5333 },
    description: 'Senderismo, ríos y bosque de niebla para los que buscan un parche de naturaleza y aventura.',
  },
];

const EVENTS = [
  {
    title: 'Noche de trova en el Lago',
    category: 'MUSICA',
    inDays: 2,
    hour: 19,
    location: { lat: 4.8121, lng: -75.6969 },
    address: 'Parque El Lago Uribe Uribe',
    description: 'Trovadores de la región, buena música y mejor ambiente. Entrada libre.',
  },
  {
    title: 'Mercado campesino y gastronómico',
    category: 'GASTRONOMIA',
    inDays: 4,
    hour: 9,
    location: { lat: 4.8143, lng: -75.6946 },
    address: 'Plaza de Bolívar',
    description: 'Productores locales, comida típica y café de origen directamente del campo.',
  },
  {
    title: 'Caminata ecológica al amanecer',
    category: 'DEPORTE',
    inDays: 6,
    hour: 6,
    location: { lat: 4.7333, lng: -75.5333 },
    address: 'Entrada al Parque Ucumarí',
    description: 'Ruta guiada de nivel medio. Lleva agua, bloqueador y ganas de parchar.',
  },
  {
    title: 'Festival de cine al parque',
    category: 'CULTURA',
    inDays: 9,
    hour: 18,
    location: { lat: 4.8195, lng: -75.6915 },
    address: 'Cerca al Viaducto',
    description: 'Cortometrajes de realizadores del Eje Cafetero proyectados al aire libre.',
  },
];

const CONTENTS = [
  {
    type: 'HISTORIA',
    title: '10 frases que solo entiende un pereirano',
    body: '"Ahí mismito", "qué boleta", "parce", "vamos a mecatear"... Te explicamos el diccionario que todo visitante necesita.',
    tags: ['cultura', 'humor'],
  },
  {
    type: 'PLAN',
    title: 'Plan de domingo con menos de 30 mil pesos',
    body: 'Caminata por el centro, almuerzo corriente, helado en el Lago y atardecer en el Viaducto. ¿Quién se apunta?',
    tags: ['planes', 'económico'],
  },
  {
    type: 'HISTORIA',
    title: 'La guía definitiva para pedir un tinto como local',
    body: 'Tinto, perico, campesino, con leche... cada pedido tiene su ciencia y en Pereira se toma muy en serio.',
    tags: ['café', 'cultura'],
  },
  {
    type: 'PLAN',
    title: 'Ruta de miradores para ver la ciudad de noche',
    body: 'Tres paradas para tomar la foto perfecta de Pereira iluminada. Lleva chaqueta: en la noche refresca.',
    tags: ['miradores', 'fotografía'],
  },
];

async function seedDemoData({ placeRepository, eventRepository, contentRepository, logger, config }) {
  if (!config.seedDemoData) return;

  if ((await placeRepository.count()) === 0) {
    for (const p of PLACES) await placeRepository.create(Place.create({ ...p, createdBy: SYSTEM }));
    logger.info(`Sitios turísticos de demostración creados: ${PLACES.length}`);
  }

  if ((await eventRepository.count()) === 0) {
    for (const e of EVENTS) {
      const start = new Date(Date.now() + e.inDays * DAY);
      start.setUTCHours(e.hour + 5, 0, 0, 0); // hora local Colombia (UTC-5)
      await eventRepository.create(
        ParcheEvent.create({ ...e, startsAt: start, organizer: SYSTEM, official: true }),
      );
    }
    logger.info(`Eventos de demostración creados: ${EVENTS.length}`);
  }

  if ((await contentRepository.count()) === 0) {
    for (const c of CONTENTS) await contentRepository.create(EntertainmentContent.create({ ...c, author: SYSTEM }));
    logger.info(`Contenidos de demostración creados: ${CONTENTS.length}`);
  }
}

module.exports = { seedDemoData };
