'use strict';

const { createContainer, asClass, asValue, InjectionMode } = require('awilix');
const { createAuth } = require('@urbano/shared');
const { MongoMediaRepository } = require('./infrastructure/repositories/mongo-media.repository');
const { BullMqJobQueue } = require('./infrastructure/queue/bullmq-job-queue');
const { BullMqJobWorker } = require('./infrastructure/queue/bullmq-job-worker');
const { LocalFileStorage } = require('./infrastructure/storage/local-file-storage');
const { SharpImageProcessor } = require('./infrastructure/processing/sharp-image-processor');
const { MediaService } = require('./application/media.service');
const { ProcessMediaUseCase } = require('./application/process-media.usecase');

/**
 * Composition Root compartido por los dos procesos del contexto de Medios.
 * Awilix resuelve de forma perezosa: la API nunca instancia el Worker ni sharp,
 * y el Worker nunca instancia la cola productora ni Express.
 */
function buildContainer({ config, logger, connection }) {
  const container = createContainer({ injectionMode: InjectionMode.PROXY });

  container.register({
    config: asValue(config),
    logger: asValue(logger),
    connection: asValue(connection),
    auth: asValue(createAuth({ secret: config.jwtSecret })),

    // Adaptadores
    mediaRepository: asClass(MongoMediaRepository).singleton(),
    fileStorage: asClass(LocalFileStorage).singleton(),
    imageProcessor: asClass(SharpImageProcessor).singleton(),
    jobQueue: asClass(BullMqJobQueue).singleton(),
    jobWorker: asClass(BullMqJobWorker).singleton(),

    // Casos de uso
    mediaService: asClass(MediaService).singleton(),
    processMediaUseCase: asClass(ProcessMediaUseCase).singleton(),
  });

  return container;
}

module.exports = { buildContainer };
