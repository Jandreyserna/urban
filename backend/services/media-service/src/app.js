'use strict';

const express = require('express');
const { requestId, createErrorHandler, notFoundHandler, errorMappers, ServiceUnavailableError } = require('@urbano/shared');
const { createMediaRouter } = require('./interfaces/http/media.routes');

function createApp(container) {
  const deps = container.cradle;
  const app = express();

  app.disable('x-powered-by');
  app.use(requestId);

  app.get('/health', async (_req, res) => {
    if (deps.connection.readyState !== 1) throw new ServiceUnavailableError('MongoDB no está conectado');
    await deps.jobQueue.ping();
    res.json({ status: 'ok', service: deps.config.serviceName, queue: await deps.jobQueue.counts() });
  });

  app.use('/', createMediaRouter(deps));

  app.use(notFoundHandler);
  app.use(createErrorHandler({ logger: deps.logger, mappers: [errorMappers.multer, errorMappers.mongo] }));
  return app;
}

module.exports = { createApp };
