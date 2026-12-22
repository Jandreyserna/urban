'use strict';

/**
 * Shared Kernel de la plataforma.
 * Solo contiene piezas transversales y estables: NO contiene lógica de negocio de ningún bounded context.
 */
const errors = require('./src/errors');
const { createErrorHandler, notFoundHandler } = require('./src/http/error-handler');
const errorMappers = require('./src/http/error-mappers');
const { requestId } = require('./src/http/request-id');
const { validate } = require('./src/http/validate');
const { createAuth } = require('./src/auth/auth');
const { ROLES, ROLE_DESCRIPTIONS, ALL_ROLES } = require('./src/auth/roles');
const { createLogger } = require('./src/logger');
const { retry } = require('./src/utils/retry');
const { slugify } = require('./src/utils/slugify');
const { env } = require('./src/utils/env');
const { paginate } = require('./src/utils/paginate');
const { runSqlMigrations } = require('./src/db/sql-migrator');

module.exports = {
  ...errors,
  createErrorHandler,
  notFoundHandler,
  errorMappers,
  requestId,
  validate,
  createAuth,
  ROLES,
  ROLE_DESCRIPTIONS,
  ALL_ROLES,
  createLogger,
  retry,
  slugify,
  env,
  paginate,
  runSqlMigrations,
};
