'use strict';

const { randomUUID } = require('node:crypto');

/**
 * Asigna un id de correlación a cada petición. El API Gateway lo genera y lo propaga
 * en la cabecera `x-request-id`; cada servicio lo reutiliza para que los logs de una
 * misma petición se puedan seguir entre microservicios.
 */
function requestId(req, res, next) {
  const incoming = req.headers['x-request-id'];
  req.id = typeof incoming === 'string' && incoming.length <= 100 ? incoming : randomUUID();
  req.headers['x-request-id'] = req.id;
  res.setHeader('x-request-id', req.id);
  next();
}

module.exports = { requestId };
