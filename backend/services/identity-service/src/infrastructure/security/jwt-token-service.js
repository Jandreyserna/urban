'use strict';

const jwt = require('jsonwebtoken');

/**
 * Adaptador del puerto TokenService. Emite el JWT que luego verifican todos los servicios.
 * Claims: sub (id), name, email, roles.
 */
class JwtTokenService {
  constructor({ config }) {
    this.secret = config.jwt.secret;
    this.expiresIn = config.jwt.expiresIn;
  }

  issue(user) {
    const token = jwt.sign({ name: user.name, email: user.email, roles: user.roles }, this.secret, {
      subject: user.id,
      expiresIn: this.expiresIn,
    });
    const { exp } = jwt.decode(token);
    return { token, expiresAt: new Date(exp * 1000).toISOString() };
  }
}

module.exports = { JwtTokenService };
