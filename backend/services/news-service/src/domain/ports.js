'use strict';

/**
 * Puertos del contexto de Noticias (El Urbano).
 *
 * Lado de escritura (comandos) → trabaja con el agregado News.
 * Lado de lectura (consultas) → devuelve "read models" planos ya listos para la API
 * (CQRS ligero: misma BD, pero modelos de lectura optimizados con JOIN a categorías).
 *
 * @typedef {Object} NewsRepository
 * @property {(id: string) => Promise<import('./news').News|null>} findById
 * @property {(news: import('./news').News) => Promise<void>} save
 * @property {(id: string) => Promise<void>} delete
 * @property {(filters: object) => Promise<{ items: object[], total: number }>} searchPublished
 * @property {(filters: object) => Promise<{ items: object[], total: number }>} searchForEditor
 * @property {(slug: string) => Promise<object|null>} findPublishedBySlug
 * @property {(id: string) => Promise<object|null>} findViewById
 * @property {(id: string) => Promise<void>} incrementViews
 *
 * @typedef {Object} CategoryRepository
 * @property {() => Promise<object[]>} listWithCounts
 * @property {(id: number) => Promise<object|null>} findById
 * @property {(category: import('./category').Category) => Promise<object>} create
 * @property {() => Promise<number>} count
 */

module.exports = {};
