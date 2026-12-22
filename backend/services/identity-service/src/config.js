'use strict';

const { env } = require('@urbano/shared');

function loadConfig() {
  return {
    serviceName: 'identity-service',
    port: env.number('PORT', 3001),
    db: {
      host: env.string('DB_HOST', 'localhost'),
      port: env.number('DB_PORT', 3306),
      user: env.string('DB_USER', 'urbano'),
      password: env.string('DB_PASSWORD', 'urbano_pass'),
      database: env.string('DB_NAME', 'identity_db'),
    },
    jwt: {
      secret: env.string('JWT_SECRET'),
      expiresIn: env.string('JWT_EXPIRES_IN', '8h'),
    },
    superAdmin: {
      name: env.string('SUPERADMIN_NAME', 'Super Admin'),
      email: env.string('SUPERADMIN_EMAIL', 'admin@elurbano.co'),
      password: env.string('SUPERADMIN_PASSWORD', 'Admin123*'),
    },
  };
}

module.exports = { loadConfig };
