'use strict';

const { ROLES } = require('@urbano/shared');
const { User } = require('../../domain/user');

/** Crea el primer SUPER_ADMIN si todavía no existe ninguno (credenciales desde variables de entorno). */
async function seedSuperAdmin({ userRepository, passwordHasher, config, logger }) {
  if (await userRepository.existsWithRole(ROLES.SUPER_ADMIN)) return;

  const { name, email, password } = config.superAdmin;
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    existing.assignRoles([...existing.roles, ROLES.SUPER_ADMIN]);
    await userRepository.save(existing);
    logger.info('Usuario existente promovido a SUPER_ADMIN', { email });
    return;
  }

  const user = User.create({
    name,
    email,
    passwordHash: await passwordHasher.hash(password),
    roles: [ROLES.SUPER_ADMIN, ROLES.EDITOR_URBANO, ROLES.EDITOR_PARCHE],
  });
  await userRepository.save(user);
  logger.info('SUPER_ADMIN inicial creado. Cambia la contraseña por defecto en producción.', { email });
}

module.exports = { seedSuperAdmin };
