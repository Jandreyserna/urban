'use strict';

const { ValidationError } = require('../errors');

/**
 * Valida `data` contra un esquema con interfaz `safeParse` (zod).
 * Devuelve los datos ya limpios/transformados o lanza ValidationError con el detalle por campo.
 * No depende de zod directamente: cualquier esquema con `safeParse` sirve.
 */
function validate(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  const details = result.error.issues.map((issue) => ({
    field: issue.path.join('.') || '(raíz)',
    message: issue.message,
  }));
  throw new ValidationError('Los datos enviados no son válidos', details);
}

module.exports = { validate };
