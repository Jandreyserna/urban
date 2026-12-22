'use strict';

/**
 * Proceso WORKER del contexto de Medios (contenedor media-worker).
 * No expone HTTP: consume la cola de Redis y procesa imágenes en segundo plano.
 */
const { createLogger } = require('@urbano/shared');
const { loadConfig } = require('./config');
const { connectMongo } = require('./infrastructure/database/mongo');
const { buildContainer } = require('./container');

async function main() {
  const config = loadConfig();
  const logger = createLogger('media-worker');

  const connection = await connectMongo(config.mongoUri, logger);
  const container = buildContainer({ config, logger, connection });
  await container.cradle.fileStorage.ensureDirectories();

  const { jobWorker } = container.cradle;
  jobWorker.start();

  const shutdown = async (signal) => {
    logger.info(`Recibido ${signal}, terminando trabajos en curso...`);
    await jobWorker.stop();
    await connection.close();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('Error fatal al iniciar media-worker', err);
  process.exit(1);
});
