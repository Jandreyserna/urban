'use strict';

/**
 * Lectura tipada de variables de entorno. Falla rápido al arrancar si falta algo obligatorio.
 */
const env = {
  string(name, fallback) {
    const value = process.env[name];
    if (value === undefined || value === '') {
      if (fallback === undefined) throw new Error(`Falta la variable de entorno obligatoria ${name}`);
      return fallback;
    }
    return value;
  },
  number(name, fallback) {
    const raw = process.env[name];
    if (raw === undefined || raw === '') {
      if (fallback === undefined) throw new Error(`Falta la variable de entorno obligatoria ${name}`);
      return fallback;
    }
    const value = Number(raw);
    if (Number.isNaN(value)) throw new Error(`La variable de entorno ${name} debe ser numérica`);
    return value;
  },
  bool(name, fallback = false) {
    const raw = process.env[name];
    if (raw === undefined || raw === '') return fallback;
    return ['1', 'true', 'yes', 'si'].includes(raw.toLowerCase());
  },
};

module.exports = { env };
