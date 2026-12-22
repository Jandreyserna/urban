'use strict';

const { randomUUID } = require('node:crypto');
const { DomainError, ValidationError, ALL_ROLES, ROLES } = require('@urbano/shared');

const USER_STATUS = Object.freeze({ ACTIVE: 'ACTIVE', INACTIVE: 'INACTIVE' });

/** Value Object: correo normalizado y validado. Inmutable. */
class Email {
  constructor(value) {
    const normalized = String(value ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new ValidationError('El correo no es válido');
    this.value = normalized;
    Object.freeze(this);
  }

  toString() {
    return this.value;
  }
}

/**
 * Aggregate Root del contexto de Identidad.
 * Protege sus invariantes: siempre tiene al menos un rol válido y un estado conocido.
 */
class User {
  constructor({ id, name, email, passwordHash, roles = [], status = USER_STATUS.ACTIVE, createdAt, updatedAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.roles = roles;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  /** Factory method: único punto de creación de usuarios nuevos. */
  static create({ name, email, passwordHash, roles = [ROLES.USER] }) {
    const cleanName = String(name ?? '').trim();
    if (cleanName.length < 2) throw new ValidationError('El nombre debe tener al menos 2 caracteres');

    const user = new User({
      id: randomUUID(),
      name: cleanName,
      email: new Email(email).value,
      passwordHash,
      status: USER_STATUS.ACTIVE,
      createdAt: new Date(),
    });
    user.assignRoles(roles);
    return user;
  }

  assignRoles(roles) {
    const unique = [...new Set(roles)];
    if (unique.length === 0) throw new DomainError('El usuario debe tener al menos un rol');
    const invalid = unique.filter((role) => !ALL_ROLES.includes(role));
    if (invalid.length > 0) throw new DomainError(`Roles no válidos: ${invalid.join(', ')}`);
    this.roles = unique;
  }

  hasRole(role) {
    return this.roles.includes(role);
  }

  isActive() {
    return this.status === USER_STATUS.ACTIVE;
  }

  changeStatus(status) {
    if (!Object.values(USER_STATUS).includes(status)) throw new DomainError(`Estado no válido: ${status}`);
    this.status = status;
  }

  /** Representación segura para exponer fuera del agregado (sin hash de contraseña). */
  toPublic() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      roles: this.roles,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}

module.exports = { User, Email, USER_STATUS };
