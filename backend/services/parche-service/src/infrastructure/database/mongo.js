'use strict';

const mongoose = require('mongoose');
const { retry } = require('@urbano/shared');

/** Conecta Mongoose (con reintentos mientras el contenedor de MongoDB arranca). */
async function connectMongo(uri, logger) {
  await retry(() => mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 }), { label: 'Conexión a MongoDB', logger });
  logger.info('Conectado a MongoDB', { database: mongoose.connection.name });
  return mongoose.connection;
}

module.exports = { connectMongo };
