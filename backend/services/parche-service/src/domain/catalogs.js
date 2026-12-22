'use strict';

/** Catálogos del lenguaje ubicuo de Parche Pereirano. */

const PLACE_CATEGORIES = Object.freeze([
  'NATURALEZA',
  'GASTRONOMIA',
  'CULTURA',
  'AVENTURA',
  'PARQUE',
  'MIRADOR',
  'TERMALES',
  'RUMBA',
]);

const EVENT_CATEGORIES = Object.freeze([
  'MUSICA',
  'CULTURA',
  'DEPORTE',
  'GASTRONOMIA',
  'FERIA',
  'RUMBA',
  'COMUNIDAD',
  'OTRO',
]);

/** Tipos de contenido de entretenimiento. */
const CONTENT_TYPES = Object.freeze(['HISTORIA', 'MEME', 'VIDEO', 'PLAN']);

/** Un muro puede pertenecer a un sitio turístico o a un evento. */
const WALL_TARGETS = Object.freeze({ PLACE: 'PLACE', EVENT: 'EVENT' });

module.exports = { PLACE_CATEGORIES, EVENT_CATEGORIES, CONTENT_TYPES, WALL_TARGETS };
