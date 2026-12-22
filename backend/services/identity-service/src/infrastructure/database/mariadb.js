'use strict';

const mysql = require('mysql2/promise');
const { retry } = require('@urbano/shared');

/**
 * Crea el pool de conexiones a MariaDB y espera a que la BD responda.
 * timezone 'Z' → todas las fechas se guardan y leen en UTC.
 */
async function createDatabasePool(dbConfig, logger) {
  const pool = mysql.createPool({
    ...dbConfig,
    connectionLimit: 10,
    timezone: 'Z',
    charset: 'utf8mb4',
  });
  await retry(() => pool.query('SELECT 1'), { label: 'Conexión a MariaDB', logger });
  logger.info('Conectado a MariaDB', { database: dbConfig.database });
  return pool;
}

module.exports = { createDatabasePool };
