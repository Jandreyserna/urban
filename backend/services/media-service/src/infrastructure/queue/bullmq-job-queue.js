'use strict';

const { Queue } = require('bullmq');

/**
 * Adaptador PRODUCTOR sobre BullMQ (Redis).
 * Política de reintentos por defecto: N intentos con backoff exponencial.
 */
class BullMqJobQueue {
  constructor({ config }) {
    this.queue = new Queue(config.queue.name, {
      connection: config.redis,
      defaultJobOptions: {
        attempts: config.queue.attempts,
        backoff: { type: 'exponential', delay: config.queue.backoffMs },
        removeOnComplete: 1000,
        removeOnFail: 5000,
      },
    });
  }

  async enqueue(name, payload, { jobId } = {}) {
    await this.queue.add(name, payload, jobId ? { jobId } : undefined);
  }

  /** Verifica que Redis responda (cualquier consulta a la cola falla si no hay conexión). */
  async ping() {
    await this.queue.getJobCounts('waiting');
  }

  async counts() {
    return this.queue.getJobCounts('waiting', 'active', 'completed', 'failed', 'delayed');
  }

  close() {
    return this.queue.close();
  }
}

module.exports = { BullMqJobQueue };
