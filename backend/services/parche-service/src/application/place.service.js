'use strict';

const { NotFoundError, ForbiddenError, ROLES } = require('@urbano/shared');
const { Place } = require('../domain/place');
const { WALL_TARGETS } = require('../domain/catalogs');

/** Casos de uso de sitios turísticos (los crean editores de Parche o el super admin). */
class PlaceService {
  constructor({ placeRepository, wallPostRepository, auth }) {
    this.placeRepository = placeRepository;
    this.wallPostRepository = wallPostRepository;
    this.auth = auth;
  }

  list(filters) {
    return this.placeRepository.list(filters);
  }

  async get(id) {
    const place = await this.placeRepository.findById(id);
    if (!place) throw new NotFoundError('Sitio turístico', id);
    return place;
  }

  create(user, data) {
    const place = Place.create({ ...data, createdBy: { id: user.id, name: user.name } });
    return this.placeRepository.create(place);
  }

  async update(user, id, data) {
    const place = await this.placeRepository.findEntityById(id);
    if (!place) throw new NotFoundError('Sitio turístico', id);
    this.#assertCanManage(user, place);
    place.edit(data);
    return this.placeRepository.update(id, place);
  }

  async remove(user, id) {
    const place = await this.placeRepository.findEntityById(id);
    if (!place) throw new NotFoundError('Sitio turístico', id);
    this.#assertCanManage(user, place);
    await this.wallPostRepository.deleteByTarget(WALL_TARGETS.PLACE, id);
    await this.placeRepository.delete(id);
  }

  #assertCanManage(user, place) {
    const isCreator = place.createdBy?.id === user.id;
    const isParcheEditor = user.roles.includes(ROLES.EDITOR_PARCHE);
    if (!isCreator && !isParcheEditor && !this.auth.isAdmin(user)) {
      throw new ForbiddenError('No puedes modificar este sitio turístico');
    }
  }
}

module.exports = { PlaceService };
