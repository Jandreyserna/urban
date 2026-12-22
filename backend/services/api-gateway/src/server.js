'use strict';

const { createLogger } = require('@urbano/shared');
const { loadConfig } = require('./config');
const { createApp } = require('./app');

const config = loadConfig();
const logger = createLogger(config.serviceName);

const server = createApp({ config, logger }).listen(config.port, () => {
  logger.info(`API Gateway escuchando en el puerto ${config.port}`, {
    routes: config.routes.map((r) => `${r.prefix} → ${r.target}`),
  });
});

const shutdown = (signal) => {
  logger.info(`Recibido ${signal}, cerrando...`);
  server.close(() => process.exit(0));
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
