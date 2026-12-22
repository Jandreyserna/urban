'use strict';

const { createLogger, runSqlMigrations } = require('@urbano/shared');
const { loadConfig } = require('./config');
const { createDatabasePool } = require('./infrastructure/database/mariadb');
const migrations = require('./infrastructure/database/migrations');
const { seedSuperAdmin } = require('./infrastructure/seed/super-admin.seed');
const { buildContainer } = require('./container');
const { createApp } = require('./app');

async function main() {
  const config = loadConfig();
  const logger = createLogger(config.serviceName);

  const db = await createDatabasePool(config.db, logger);
  await runSqlMigrations({ pool: db, migrations, logger });

  const container = buildContainer({ config, logger, db });
  await seedSuperAdmin(container.cradle);

  const server = createApp(container).listen(config.port, () => {
    logger.info(`${config.serviceName} escuchando en el puerto ${config.port}`);
  });

  const shutdown = async (signal) => {
    logger.info(`Recibido ${signal}, cerrando...`);
    server.close();
    await db.end();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('Error fatal al iniciar identity-service', err);
  process.exit(1);
});
