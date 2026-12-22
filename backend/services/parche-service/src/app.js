'use strict';

const express = require('express');
const { requestId, createErrorHandler, notFoundHandler, errorMappers, ServiceUnavailableError } = require('@urbano/shared');
const routes = require('./interfaces/http/routes');

function createApp(container) {
  const deps = container.cradle;
  const app = express();

  app.disable('x-powered-by');
  app.use(requestId);
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    if (deps.connection.readyState !== 1) throw new ServiceUnavailableError('MongoDB no está conectado');
    res.json({ status: 'ok', service: deps.config.serviceName });
  });

  app.use('/map', routes.createExploreRouter(deps));
  app.use('/contents', routes.createContentsRouter(deps));
  app.use('/places', routes.createPlacesRouter(deps));
  app.use('/events', routes.createEventsRouter(deps));
  app.use('/wall', routes.createWallRouter(deps));
  app.use('/profiles', routes.createProfilesRouter(deps));

  app.use(notFoundHandler);
  app.use(createErrorHandler({ logger: deps.logger, mappers: [errorMappers.mongo] }));
  return app;
}

module.exports = { createApp };
