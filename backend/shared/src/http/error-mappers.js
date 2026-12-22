'use strict';

const {
  ValidationError,
  ConflictError,
  NotFoundError,
  PayloadTooLargeError,
  ServiceUnavailableError,
} = require('../errors');

/**
 * Cadena de responsabilidad para traducir errores técnicos (driver de BD, multer, body-parser)
 * a errores de aplicación. Cada mapper recibe el error y devuelve un AppError o `undefined`
 * si no sabe manejarlo. El error-handler los prueba en orden.
 */

/** Errores del parser JSON de Express. */
function bodyParser(err) {
  if (err.type === 'entity.parse.failed') return new ValidationError('El cuerpo de la petición no es un JSON válido');
  if (err.type === 'entity.too.large') return new PayloadTooLargeError('El cuerpo de la petición es demasiado grande');
  return undefined;
}

/** Errores del driver mysql2 / MariaDB. */
function mysql(err) {
  if (err.code === 'ER_DUP_ENTRY') return new ConflictError('Ya existe un registro con esos datos');
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return new ValidationError('Una referencia enviada no existe');
  if (['ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ETIMEDOUT'].includes(err.code)) {
    return new ServiceUnavailableError('La base de datos no está disponible', err);
  }
  return undefined;
}

/** Errores de MongoDB / Mongoose. */
function mongo(err) {
  if (err.code === 11000) return new ConflictError('Ya existe un registro con esos datos');
  if (err.name === 'CastError') return new NotFoundError('Recurso');
  if (err.name === 'ValidationError' && err.errors) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ValidationError('Los datos enviados no son válidos', details);
  }
  if (['MongoNetworkError', 'MongoServerSelectionError'].includes(err.name)) {
    return new ServiceUnavailableError('La base de datos no está disponible', err);
  }
  return undefined;
}

/** Errores de multer (subida de archivos). */
function multer(err) {
  if (err.name !== 'MulterError') return undefined;
  if (err.code === 'LIMIT_FILE_SIZE') return new PayloadTooLargeError('El archivo supera el tamaño máximo permitido');
  return new ValidationError(`Error al recibir el archivo: ${err.message}`);
}

module.exports = { bodyParser, mysql, mongo, multer };
