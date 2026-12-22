'use strict';

const { env } = require('@urbano/shared');

function loadConfig() {
  return {
    serviceName: 'media-service',
    port: env.number('PORT', 3004),
    mongoUri: env.string('MONGO_URI', 'mongodb://localhost:27017/media_db'),
    jwtSecret: env.string('JWT_SECRET'),
    redis: {
      host: env.string('REDIS_HOST', 'localhost'),
      port: env.number('REDIS_PORT', 6379),
    },
    queue: {
      name: env.string('MEDIA_QUEUE_NAME', 'media-processing'),
      attempts: env.number('MEDIA_JOB_ATTEMPTS', 3),
      backoffMs: env.number('MEDIA_JOB_BACKOFF_MS', 2000),
    },
    worker: {
      concurrency: env.number('WORKER_CONCURRENCY', 2),
    },
    storage: {
      root: env.string('UPLOADS_DIR', '/data/uploads'),
      /** Prefijo público con el que el gateway expone los archivos procesados. */
      publicBaseUrl: env.string('MEDIA_PUBLIC_BASE_URL', '/api/media'),
      maxFileSizeMb: env.number('MAX_FILE_SIZE_MB', 8),
    },
    images: {
      largeWidth: env.number('IMAGE_LARGE_WIDTH', 1600),
      thumbWidth: env.number('IMAGE_THUMB_WIDTH', 480),
      quality: env.number('IMAGE_QUALITY', 80),
    },
  };
}

module.exports = { loadConfig };
