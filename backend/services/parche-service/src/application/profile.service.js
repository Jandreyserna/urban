'use strict';

const { NotFoundError } = require('@urbano/shared');
const { Profile } = require('../domain/profile');

/** Perfil "tipo red social": datos propios, estadísticas, instantáneas y eventos creados. */
class ProfileService {
  constructor({ profileRepository, wallPostRepository, eventRepository }) {
    this.profileRepository = profileRepository;
    this.wallPostRepository = wallPostRepository;
    this.eventRepository = eventRepository;
  }

  /** Crea el perfil la primera vez que el usuario usa Parche (proyección del usuario de Identidad). */
  async ensureProfile(user) {
    const existing = await this.profileRepository.findByUserId(user.id);
    if (existing) return existing;
    return new Profile(await this.profileRepository.save(Profile.fromIdentity(user)));
  }

  async getMine(user) {
    await this.ensureProfile(user);
    return this.getPublic(user.id);
  }

  async updateMine(user, data) {
    const profile = await this.ensureProfile(user);
    profile.edit(data);
    const saved = await this.profileRepository.save(profile);
    await this.wallPostRepository.updateAuthorSnapshot(user.id, { name: saved.displayName, avatarUrl: saved.avatarUrl });
    return this.getPublic(user.id);
  }

  async getPublic(userId) {
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) throw new NotFoundError('Perfil');

    const [postStats, eventsCreated, recentPosts, events] = await Promise.all([
      this.wallPostRepository.authorStats(userId),
      this.eventRepository.countByOrganizer(userId),
      this.wallPostRepository.listByAuthor(userId, { limit: 30 }),
      this.eventRepository.list({ when: 'all', organizerId: userId, limit: 20, offset: 0 }),
    ]);

    return {
      profile: { ...profile.toPersistence(), memberSince: profile.createdAt },
      stats: { ...postStats, eventsCreated },
      posts: recentPosts,
      events: events.items,
    };
  }
}

module.exports = { ProfileService };
