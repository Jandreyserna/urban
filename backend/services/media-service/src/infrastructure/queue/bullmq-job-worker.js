'use strict';

const { Worker } = require('bullmq');
const { JOBS } = require('../../domain/ports');

/**
 * Adaptador CONSUMIDOR sobre BullMQ: toma trabajos de la cola y los delega al caso de uso.
 * La concurrencia (cuántas imágenes en paralelo) se configura con WORKER_CONCURRENCY.
 * Para escalar horizontalmente basta con levantar más réplicas del contenedor media-worker.
 */
class BullMqJobWorker {
  constructor({ config, logger, processMediaUseCase }) {
    this.config = config;
    this.logger = logger;
    this.handlers = {
      [JOBS.PROCESS_IMAGE]: (job) =>
        processMediaUseCase.execute({
          mediaId: job.data.mediaId,
          attempt: job.attemptsMade + 1,
          maxAttempts: job.opts.attempts ?? 1,
        }),
    };
  }

  start() {
    const { queue, redis, worker } = this.config;

    this.worker = new Worker(
      queue.name,
      async (job) => {
        const handler = this.handlers[job.name];
        if (!handler) throw new Error(`Tipo de trabajo desconocido: ${job.name}`);
        return handler(job);
      },
      { connection: redis, concurrency: worker.concurrency },
    );

    this.worker.on('completed', (job) => {
      this.logger.info('Trabajo completado', { jobId: job.id, name: job.name });
    });
    this.worker.on('failed', (job, err) => {
      const finalAttempt = job && job.attemptsMade >= (job.opts.attempts ?? 1);
      this.logger[finalAttempt ? 'error' : 'warn'](finalAttempt ? 'Trabajo fallido definitivamente' : 'Trabajo falló, se reintentará', {
        jobId: job?.id,
        attemptsMade: job?.attemptsMade,
        error: err.message,
      });
    });
    this.worker.on('error', (err) => this.logger.error('Error en el worker', { error: err.message }));

    this.logger.info('Worker escuchando la cola', { queue: queue.name, concurrency: worker.concurrency });
  }

  async stop() {
    await this.worker?.close();
  }
}

module.exports = { BullMqJobWorker };
