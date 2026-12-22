'use strict';

const mysql = require('mysql2/promise');
const { retry } = require('@urbano/shared');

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
