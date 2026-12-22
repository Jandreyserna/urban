'use strict';

const { AppError, NotFoundError } = require('../errors');
const { bodyParser } = require('./error-mappers');

/**
 * Middleware centralizado de errores (último eslabón de la cadena de Express).
 *
 * 1. Normaliza cualquier error a un AppError usando los mappers (chain of responsibility).
 * 2. Registra en el log: warn para errores 4xx, error con stack para 5xx.
 * 3. Responde SIEMPRE con el mismo contrato:
 *    { "error": { "code", "message", "details"?, "requestId" } }
 *
 * Los errores no controlados (bugs) nunca filtran su mensaje interno al cliente.
 */
function createErrorHandler({ logger, mappers = [] }) {
  const chain = [bodyParser, ...mappers];

  function normalize(err) {
    if (err instanceof AppError) return err;
    for (const map of chain) {
      const mapped = map(err);
      if (mapped) return mapped;
    }
    return new AppError('Ocurrió un error inesperado, intenta de nuevo', { statusCode: 500, code: 'INTERNAL_ERROR' });
  }

  // Express identifica los manejadores de error por tener 4 parámetros.
  // eslint-disable-next-line no-unused-vars
  return function errorHandler(err, req, res, _next) {
    const appError = normalize(err);
    const meta = {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl,
      status: appError.statusCode,
      code: appError.code,
    };

    if (appError.statusCode >= 500) {
      logger.error(err.message, { ...meta, stack: err.stack });
    } else {
      logger.warn(appError.message, meta);
    }

    if (res.headersSent) return;

    res.status(appError.statusCode).json({
      error: {
        code: appError.code,
        message: appError.message,
        ...(appError.details ? { details: appError.details } : {}),
        requestId: req.id,
      },
    });
  };
}

/** Rutas no registradas → 404 con el mismo formato de error. */
function notFoundHandler(req, _res, next) {
  next(new NotFoundError(`Ruta ${req.method} ${req.originalUrl}`));
}

module.exports = { createErrorHandler, notFoundHandler };
