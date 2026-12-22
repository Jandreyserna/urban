'use strict';

const { env } = require('@urbano/shared');

function loadConfig() {
  return {
    serviceName: 'news-service',
    port: env.number('PORT', 3002),
    db: {
      host: env.string('DB_HOST', 'localhost'),
      port: env.number('DB_PORT', 3306),
      user: env.string('DB_USER', 'urbano'),
      password: env.string('DB_PASSWORD', 'urbano_pass'),
      database: env.string('DB_NAME', 'news_db'),
    },
    jwtSecret: env.string('JWT_SECRET'),
    /** Zona horaria editorial (Colombia, UTC-5 sin horario de verano) para filtrar "por día". */
    timezoneOffset: env.string('TIMEZONE_OFFSET', '-05:00'),
    seedDemoData: env.bool('SEED_DEMO_DATA', true),
  };
}

module.exports = { loadConfig };
