'use strict';

const { ConflictError, UnauthorizedError, ForbiddenError, NotFoundError, ROLES } = require('@urbano/shared');
const { User } = require('../domain/user');

/**
 * Casos de uso de autenticación: registro público, inicio de sesión y "quién soy".
 * Recibe sus dependencias por constructor (inyectadas por Awilix).
 */
class AuthService {
  /**
   * @param {{ userRepository: import('../domain/ports').UserRepository,
   *           passwordHasher: import('../domain/ports').PasswordHasher,
   *           tokenService: import('../domain/ports').TokenService }} deps
   */
  constructor({ userRepository, passwordHasher, tokenService }) {
    this.userRepository = userRepository;
    this.passwordHasher = passwordHasher;
    this.tokenService = tokenService;
  }

  /** Registro abierto (comunidad de Parche Pereirano): siempre con rol USER. */
  async register({ name, email, password }) {
    if (await this.userRepository.findByEmail(email)) {
      throw new ConflictError('Ya existe una cuenta registrada con ese correo');
    }
    const passwordHash = await this.passwordHasher.hash(password);
    const user = User.create({ name, email, passwordHash, roles: [ROLES.USER] });
    await this.userRepository.save(user);
    return this.#session(user);
  }

  async login({ email, password }) {
    const user = await this.userRepository.findByEmail(email);
    const valid = user ? await this.passwordHasher.compare(password, user.passwordHash) : false;
    if (!valid) throw new UnauthorizedError('Correo o contraseña incorrectos');
    if (!user.isActive()) throw new ForbiddenError('Tu cuenta está desactivada, contacta a un administrador');
    return this.#session(user);
  }

  async me(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundError('Usuario', userId);
    return user.toPublic();
  }

  #session(user) {
    const { token, expiresAt } = this.tokenService.issue(user);
    return { token, expiresAt, user: user.toPublic() };
  }
}

module.exports = { AuthService };
