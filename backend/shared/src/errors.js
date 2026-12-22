'use strict';

/**
 * Patrón de errores: jerarquía de errores de aplicación.
 *
 * - Toda falla "esperada" (operacional) se representa con una subclase de AppError.
 * - Cada subclase sabe su statusCode HTTP y un `code` estable que el frontend puede usar.
 * - Las capas de dominio/aplicación lanzan estos errores; la capa HTTP (error-handler)
 *   es la única que los traduce a respuestas. Así el dominio nunca conoce Express.
 */
class AppError extends Error {
  constructor(message, { statusCode = 500, code = 'INTERNAL_ERROR', details, cause } = {}) {
    super(message, cause ? { cause } : undefined);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}

/** 400: los datos de entrada no cumplen el contrato. */
class ValidationError extends AppError {
  constructor(message = 'Los datos enviados no son válidos', details) {
    super(message, { statusCode: 400, code: 'VALIDATION_ERROR', details });
  }
}

/** 401: no hay sesión o el token no es válido. */
class UnauthorizedError extends AppError {
  constructor(message = 'Debes iniciar sesión para continuar') {
    super(message, { statusCode: 401, code: 'UNAUTHORIZED' });
  }
}

/** 403: hay sesión pero no tiene permisos. */
class ForbiddenError extends AppError {
  constructor(message = 'No tienes permisos para realizar esta acción') {
    super(message, { statusCode: 403, code: 'FORBIDDEN' });
  }
}

/** 404: el recurso no existe. */
class NotFoundError extends AppError {
  constructor(resource = 'Recurso', id) {
    super(id ? `Recurso no encontrado: ${resource} (${id})` : `Recurso no encontrado: ${resource}`, {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  }
}

/** 409: conflicto con el estado actual (p. ej. correo ya registrado). */
class ConflictError extends AppError {
  constructor(message = 'El recurso ya existe') {
    super(message, { statusCode: 409, code: 'CONFLICT' });
  }
}

/** 422: se violó una regla de negocio del dominio. */
class DomainError extends AppError {
  constructor(message, details) {
    super(message, { statusCode: 422, code: 'BUSINESS_RULE_VIOLATION', details });
  }
}

/** 413: el archivo o cuerpo excede el tamaño permitido. */
class PayloadTooLargeError extends AppError {
  constructor(message = 'El archivo o contenido es demasiado grande') {
    super(message, { statusCode: 413, code: 'PAYLOAD_TOO_LARGE' });
  }
}

/** 503: una dependencia de infraestructura (BD, cola, otro servicio) no responde. */
class ServiceUnavailableError extends AppError {
  constructor(message = 'Servicio temporalmente no disponible', cause) {
    super(message, { statusCode: 503, code: 'SERVICE_UNAVAILABLE', cause });
  }
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  DomainError,
  PayloadTooLargeError,
  ServiceUnavailableError,
};
