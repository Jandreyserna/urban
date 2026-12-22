'use strict';

const { env } = require('@urbano/shared');

function loadConfig() {
  return {
    serviceName: 'api-gateway',
    port: env.number('PORT', 8080),
    corsOrigins: env.string('CORS_ORIGINS', 'http://localhost:4200').split(',').map((o) => o.trim()),
    rateLimit: {
      windowMs: env.number('RATE_LIMIT_WINDOW_MS', 60_000),
      max: env.number('RATE_LIMIT_MAX', 600),
      authMax: env.number('RATE_LIMIT_AUTH_MAX', 30),
    },
    /** Tabla de enrutamiento: prefijo público → microservicio interno. */
    routes: [
      { prefix: '/api/identity', name: 'identity-service', target: env.string('IDENTITY_SERVICE_URL', 'http://localhost:3001') },
      { prefix: '/api/urbano', name: 'news-service', target: env.string('NEWS_SERVICE_URL', 'http://localhost:3002') },
      { prefix: '/api/parche', name: 'parche-service', target: env.string('PARCHE_SERVICE_URL', 'http://localhost:3003') },
      { prefix: '/api/media', name: 'media-service', target: env.string('MEDIA_SERVICE_URL', 'http://localhost:3004') },
    ],
  };
}

module.exports = { loadConfig };
