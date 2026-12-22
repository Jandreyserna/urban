'use strict';

const { NotFoundError, ForbiddenError, ROLES } = require('@urbano/shared');
const { ParcheEvent } = require('../domain/event');
const { WALL_TARGETS } = require('../domain/catalogs');

/** Casos de uso de eventos: cualquier usuario registrado puede crear uno. */
class EventService {
  constructor({ eventRepository, wallPostRepository, profileService, auth }) {
    this.eventRepository = eventRepository;
    this.wallPostRepository = wallPostRepository;
    this.profileService = profileService;
    this.auth = auth;
  }

  list(filters) {
    return this.eventRepository.list(filters);
  }

  async get(id) {
    const event = await this.eventRepository.findById(id);
    if (!event) throw new NotFoundError('Evento', id);
    return event;
  }

  async create(user, data) {
    const profile = await this.profileService.ensureProfile(user);
    const official = user.roles.includes(ROLES.EDITOR_PARCHE) || this.auth.isAdmin(user);
    const event = ParcheEvent.create({
      ...data,
      organizer: { id: user.id, name: profile.displayName, avatarUrl: profile.avatarUrl ?? undefined },
      official,
    });
    return this.eventRepository.create(event);
  }

  async remove(user, id) {
    const event = await this.get(id);
    const canManage =
      event.organizer.id === user.id || user.roles.includes(ROLES.EDITOR_PARCHE) || this.auth.isAdmin(user);
    if (!canManage) throw new ForbiddenError('Solo el organizador o un editor puede eliminar este evento');
    await this.wallPostRepository.deleteByTarget(WALL_TARGETS.EVENT, id);
    await this.eventRepository.delete(id);
  }
}

module.exports = { EventService };
