'use strict';

const express = require('express');
const { requestId, createErrorHandler, notFoundHandler, errorMappers } = require('@urbano/shared');
const { createAuthRouter } = require('./interfaces/http/auth.routes');
const { createUsersRouter, createRolesRouter } = require('./interfaces/http/users.routes');

function createApp(container) {
  const deps = container.cradle;
  const app = express();

  app.disable('x-powered-by');
  app.use(requestId);
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', async (_req, res) => {
    await deps.db.query('SELECT 1');
    res.json({ status: 'ok', service: deps.config.serviceName });
  });

  app.use('/auth', createAuthRouter(deps));
  app.use('/users', createUsersRouter(deps));
  app.use('/roles', createRolesRouter(deps));

  app.use(notFoundHandler);
  app.use(createErrorHandler({ logger: deps.logger, mappers: [errorMappers.mysql] }));
  return app;
}

module.exports = { createApp };
