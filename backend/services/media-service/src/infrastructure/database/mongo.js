'use strict';

const mongoose = require('mongoose');
const { retry } = require('@urbano/shared');

async function connectMongo(uri, logger) {
  await retry(() => mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 }), { label: 'Conexión a MongoDB', logger });
  logger.info('Conectado a MongoDB', { database: mongoose.connection.name });
  return mongoose.connection;
}

module.exports = { connectMongo };
