'use strict';

const { NotFoundError, ForbiddenError } = require('@urbano/shared');
const { WallPost } = require('../domain/wall-post');
const { WALL_TARGETS } = require('../domain/catalogs');

/**
 * Casos de uso del muro de instantáneas (sitios y eventos).
 * Tras publicar o borrar, recalcula las estadísticas del sitio/evento a partir del muro.
 */
class WallService {
  constructor({ wallPostRepository, placeRepository, eventRepository, profileService, auth }) {
    this.wallPostRepository = wallPostRepository;
    this.profileService = profileService;
    this.auth = auth;
    // Strategy: cada tipo de muro sabe cómo encontrar su destino y actualizar sus estadísticas.
    this.targets = {
      [WALL_TARGETS.PLACE]: { repository: placeRepository, label: 'Sitio turístico', nameOf: (p) => p.name },
      [WALL_TARGETS.EVENT]: { repository: eventRepository, label: 'Evento', nameOf: (e) => e.title },
    };
  }

  async list(type, targetId, pagination) {
    await this.#getTarget(type, targetId);
    return this.wallPostRepository.listByTarget(type, targetId, pagination);
  }

  async publish(user, type, targetId, data) {
    const target = await this.#getTarget(type, targetId);
    const profile = await this.profileService.ensureProfile(user);

    const post = WallPost.create({
      ...data,
      target: { type, id: targetId, name: this.targets[type].nameOf(target) },
      author: { id: user.id, name: profile.displayName, avatarUrl: profile.avatarUrl ?? undefined },
    });
    const created = await this.wallPostRepository.create(post);
    await this.#refreshStats(type, targetId);
    return created;
  }

  async remove(user, postId) {
    const post = await this.wallPostRepository.findById(postId);
    if (!post) throw new NotFoundError('Instantánea', postId);
    if (post.author.id !== user.id && !this.auth.isAdmin(user)) {
      throw new ForbiddenError('Solo el autor puede borrar esta instantánea');
    }
    await this.wallPostRepository.delete(postId);
    await this.#refreshStats(post.target.type, post.target.id);
  }

  async #getTarget(type, targetId) {
    const { repository, label } = this.targets[type];
    const target = await repository.findById(targetId);
    if (!target) throw new NotFoundError(label, targetId);
    return target;
  }

  async #refreshStats(type, targetId) {
    const stats = await this.wallPostRepository.statsForTarget(type, targetId);
    await this.targets[type].repository.updateStats(targetId, stats);
  }
}

module.exports = { WallService };
