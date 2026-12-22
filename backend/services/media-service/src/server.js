'use strict';

/** Proceso API del contexto de Medios: recibe archivos y encola su procesamiento. */
const { createLogger } = require('@urbano/shared');
const { loadConfig } = require('./config');
const { connectMongo } = require('./infrastructure/database/mongo');
const { buildContainer } = require('./container');
const { createApp } = require('./app');

async function main() {
  const config = loadConfig();
  const logger = createLogger(config.serviceName);

  const connection = await connectMongo(config.mongoUri, logger);
  const container = buildContainer({ config, logger, connection });
  await container.cradle.fileStorage.ensureDirectories();

  const server = createApp(container).listen(config.port, () => {
    logger.info(`${config.serviceName} escuchando en el puerto ${config.port}`);
  });

  const shutdown = async (signal) => {
    logger.info(`Recibido ${signal}, cerrando...`);
    server.close();
    await container.cradle.jobQueue.close();
    await connection.close();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('Error fatal al iniciar media-service', err);
  process.exit(1);
});
