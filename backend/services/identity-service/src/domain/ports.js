'use strict';

/**
 * Puertos (interfaces) del dominio de Identidad.
 *
 * La capa de aplicación depende de estos contratos, no de MariaDB, bcrypt o JWT.
 * Las implementaciones concretas viven en /infrastructure y se conectan en container.js
 * mediante inyección de dependencias (principio de inversión de dependencias).
 *
 * @typedef {Object} UserRepository
 * @property {(id: string) => Promise<import('./user').User|null>} findById
 * @property {(email: string) => Promise<import('./user').User|null>} findByEmail
 * @property {(user: import('./user').User) => Promise<void>} save
 * @property {(filters: { q?: string, role?: string, status?: string, limit: number, offset: number }) => Promise<{ items: import('./user').User[], total: number }>} search
 * @property {(role: string) => Promise<boolean>} existsWithRole
 *
 * @typedef {Object} PasswordHasher
 * @property {(plain: string) => Promise<string>} hash
 * @property {(plain: string, hash: string) => Promise<boolean>} compare
 *
 * @typedef {Object} TokenService
 * @property {(user: import('./user').User) => { token: string, expiresAt: string }} issue
 */

module.exports = {};
