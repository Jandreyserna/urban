'use strict';

const { ConflictError, DomainError, NotFoundError, ROLES, ROLE_DESCRIPTIONS, ALL_ROLES } = require('@urbano/shared');
const { User, USER_STATUS } = require('../domain/user');

/**
 * Casos de uso exclusivos del SUPER_ADMIN: crear editores, cambiar roles y activar/desactivar cuentas.
 */
class UserAdminService {
  constructor({ userRepository, passwordHasher }) {
    this.userRepository = userRepository;
    this.passwordHasher = passwordHasher;
  }

  async list({ q, role, status, limit, offset }) {
    const { items, total } = await this.userRepository.search({ q, role, status, limit, offset });
    return { items: items.map((u) => u.toPublic()), total };
  }

  async create({ name, email, password, roles }) {
    if (await this.userRepository.findByEmail(email)) {
      throw new ConflictError('Ya existe una cuenta registrada con ese correo');
    }
    const passwordHash = await this.passwordHasher.hash(password);
    const user = User.create({ name, email, passwordHash, roles });
    await this.userRepository.save(user);
    return user.toPublic();
  }

  async updateRoles(actor, userId, roles) {
    const user = await this.#getOrFail(userId);
    if (actor.id === user.id && user.hasRole(ROLES.SUPER_ADMIN) && !roles.includes(ROLES.SUPER_ADMIN)) {
      throw new DomainError('No puedes quitarte tu propio rol de super administrador');
    }
    user.assignRoles(roles);
    await this.userRepository.save(user);
    return user.toPublic();
  }

  async changeStatus(actor, userId, status) {
    const user = await this.#getOrFail(userId);
    if (actor.id === user.id && status === USER_STATUS.INACTIVE) {
      throw new DomainError('No puedes desactivar tu propia cuenta');
    }
    user.changeStatus(status);
    await this.userRepository.save(user);
    return user.toPublic();
  }

  listRoles() {
    return ALL_ROLES.map((code) => ({ code, description: ROLE_DESCRIPTIONS[code] }));
  }

  async #getOrFail(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundError('Usuario', userId);
    return user;
  }
}

module.exports = { UserAdminService };
