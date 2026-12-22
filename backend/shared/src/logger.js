'use strict';

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

/**
 * Logger estructurado (una línea JSON por evento) sin dependencias externas.
 * Docker recoge stdout/stderr, así que `docker compose logs -f <servicio>` muestra todo.
 */
function createLogger(service, { level = process.env.LOG_LEVEL || 'info' } = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info;

  function write(lvl, message, meta = {}) {
    if (LEVELS[lvl] < threshold) return;
    const line = JSON.stringify({ time: new Date().toISOString(), level: lvl, service, message, ...meta });
    if (lvl === 'error') console.error(line);
    else console.log(line);
  }

  return {
    debug: (message, meta) => write('debug', message, meta),
    info: (message, meta) => write('info', message, meta),
    warn: (message, meta) => write('warn', message, meta),
    error: (message, meta) => write('error', message, meta),
  };
}

module.exports = { createLogger };
