'use strict';

const jwt = require('jsonwebtoken');
const { UnauthorizedError, ForbiddenError } = require('../errors');
const { ROLES } = require('./roles');

/**
 * Fábrica de middlewares de autenticación/autorización basados en JWT.
 * El token lo emite identity-service; los demás servicios solo lo verifican
 * con el secreto compartido (no consultan la BD de identidad en cada petición).
 *
 * Se inyecta en cada servicio a través del contenedor de dependencias.
 */
function createAuth({ secret }) {
  if (!secret) throw new Error('JWT secret es obligatorio para createAuth');

  function readToken(req) {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    return scheme === 'Bearer' && token ? token : null;
  }

  function toUser(payload) {
    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      roles: Array.isArray(payload.roles) ? payload.roles : [],
    };
  }

  /**
   * @param {{ optional?: boolean }} options optional=true deja pasar peticiones anónimas
   */
  function authenticate({ optional = false } = {}) {
    return function authenticateMiddleware(req, _res, next) {
      const token = readToken(req);
      if (!token) return optional ? next() : next(new UnauthorizedError());

      try {
        req.user = toUser(jwt.verify(token, secret));
        return next();
      } catch (err) {
        if (optional) return next();
        const message = err.name === 'TokenExpiredError' ? 'Tu sesión expiró, inicia sesión de nuevo' : 'Token de sesión inválido';
        return next(new UnauthorizedError(message));
      }
    };
  }

  /** Exige al menos uno de los roles. SUPER_ADMIN siempre pasa. */
  function authorize(...roles) {
    return function authorizeMiddleware(req, _res, next) {
      if (!req.user) return next(new UnauthorizedError());
      const userRoles = req.user.roles;
      if (userRoles.includes(ROLES.SUPER_ADMIN) || roles.some((r) => userRoles.includes(r))) return next();
      return next(new ForbiddenError());
    };
  }

  /** Útil en la capa de aplicación para reglas como "solo el autor o un admin". */
  function isAdmin(user) {
    return Boolean(user && user.roles.includes(ROLES.SUPER_ADMIN));
  }

  return { authenticate, authorize, isAdmin };
}

module.exports = { createAuth };
