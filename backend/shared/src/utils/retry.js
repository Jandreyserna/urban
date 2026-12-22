'use strict';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Reintenta una operación asíncrona (p. ej. conectar a la BD mientras el contenedor arranca).
 */
async function retry(operation, { retries = 20, delayMs = 2000, label = 'operación', logger } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      return await operation();
    } catch (err) {
      lastError = err;
      logger?.warn(`${label} falló (intento ${attempt}/${retries}), reintentando en ${delayMs} ms`, { error: err.message });
      await sleep(delayMs);
    }
  }
  throw lastError;
}

module.exports = { retry, sleep };
