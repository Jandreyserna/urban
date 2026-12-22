'use strict';

const { createLogger } = require('@urbano/shared');
const { loadConfig } = require('./config');
const { connectMongo } = require('./infrastructure/database/mongo');
const { seedDemoData } = require('./infrastructure/seed/demo.seed');
const { buildContainer } = require('./container');
const { createApp } = require('./app');

async function main() {
  const config = loadConfig();
  const logger = createLogger(config.serviceName);

  const connection = await connectMongo(config.mongoUri, logger);
  const container = buildContainer({ config, logger, connection });
  await seedDemoData(container.cradle);

  const server = createApp(container).listen(config.port, () => {
    logger.info(`${config.serviceName} escuchando en el puerto ${config.port}`);
  });

  const shutdown = async (signal) => {
    logger.info(`Recibido ${signal}, cerrando...`);
    server.close();
    await connection.close();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('Error fatal al iniciar parche-service', err);
  process.exit(1);
});
