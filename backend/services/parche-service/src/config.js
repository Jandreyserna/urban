'use strict';

const { env } = require('@urbano/shared');

function loadConfig() {
  return {
    serviceName: 'parche-service',
    port: env.number('PORT', 3003),
    mongoUri: env.string('MONGO_URI', 'mongodb://localhost:27017/parche_db'),
    jwtSecret: env.string('JWT_SECRET'),
    seedDemoData: env.bool('SEED_DEMO_DATA', true),
  };
}

module.exports = { loadConfig };
