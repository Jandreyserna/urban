'use strict';

const { createContainer, asClass, asValue, InjectionMode } = require('awilix');
const { createAuth } = require('@urbano/shared');
const { MariaDbUserRepository } = require('./infrastructure/repositories/mariadb-user.repository');
const { BcryptPasswordHasher } = require('./infrastructure/security/bcrypt-password-hasher');
const { JwtTokenService } = require('./infrastructure/security/jwt-token-service');
const { AuthService } = require('./application/auth.service');
const { UserAdminService } = require('./application/user-admin.service');

/**
 * Composition Root: el ÚNICO lugar donde se decide qué implementación concreta
 * satisface cada dependencia. Cambiar MariaDB por otro motor = cambiar una línea aquí.
 *
 * InjectionMode.PROXY → cada clase recibe en su constructor un objeto con sus dependencias
 * por nombre: constructor({ userRepository, passwordHasher }).
 */
function buildContainer({ config, logger, db }) {
  const container = createContainer({ injectionMode: InjectionMode.PROXY });

  container.register({
    // Infraestructura base
    config: asValue(config),
    logger: asValue(logger),
    db: asValue(db),
    auth: asValue(createAuth({ secret: config.jwt.secret })),

    // Adaptadores (implementan puertos del dominio)
    userRepository: asClass(MariaDbUserRepository).singleton(),
    passwordHasher: asClass(BcryptPasswordHasher).singleton(),
    tokenService: asClass(JwtTokenService).singleton(),

    // Casos de uso / servicios de aplicación
    authService: asClass(AuthService).singleton(),
    userAdminService: asClass(UserAdminService).singleton(),
  });

  return container;
}

module.exports = { buildContainer };
