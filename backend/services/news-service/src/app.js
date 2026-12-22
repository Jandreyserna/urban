'use strict';

const express = require('express');
const { requestId, createErrorHandler, notFoundHandler, errorMappers } = require('@urbano/shared');
const {
  createPublicNewsRouter,
  createEditorNewsRouter,
  createCategoriesRouter,
} = require('./interfaces/http/news.routes');

function createApp(container) {
  const deps = container.cradle;
  const app = express();

  app.disable('x-powered-by');
  app.use(requestId);
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', async (_req, res) => {
    await deps.db.query('SELECT 1');
    res.json({ status: 'ok', service: deps.config.serviceName });
  });

  app.use('/categories', createCategoriesRouter(deps));
  app.use('/news', createPublicNewsRouter(deps));
  app.use('/editor/news', createEditorNewsRouter(deps));

  app.use(notFoundHandler);
  app.use(createErrorHandler({ logger: deps.logger, mappers: [errorMappers.mysql] }));
  return app;
}

module.exports = { createApp };
