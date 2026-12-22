'use strict';

/**
 * Puertos del contexto de Medios.
 *
 * @typedef {Object} MediaRepository
 * @property {(id: string) => Promise<import('./media-asset').MediaAsset|null>} findById
 * @property {(asset: import('./media-asset').MediaAsset) => Promise<void>} save
 *
 * @typedef {Object} JobQueue  Productor del patrón Worker (Producer/Consumer)
 * @property {(name: string, payload: object, opts?: { jobId?: string }) => Promise<void>} enqueue
 * @property {() => Promise<void>} ping
 *
 * @typedef {Object} ImageProcessor
 * @property {(input: string, output: string, opts: { width: number, animated?: boolean }) => Promise<{ width: number, height: number, size: number }>} toWebp
 *
 * @typedef {Object} FileStorage
 * @property {string} rawDir
 * @property {string} processedDir
 * @property {(id: string, variant: string) => Promise<string>} prepareOutput
 * @property {(id: string, variant: string) => string} publicUrl
 * @property {(path: string) => Promise<void>} removeRaw
 */

/** Nombre del trabajo que procesa imágenes; lo comparten productor y consumidor. */
const JOBS = Object.freeze({ PROCESS_IMAGE: 'process-image' });

module.exports = { JOBS };
