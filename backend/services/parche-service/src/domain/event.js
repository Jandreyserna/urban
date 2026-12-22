'use strict';

const { DomainError } = require('@urbano/shared');
const { GeoPoint } = require('./value-objects');
const { EVENT_CATEGORIES } = require('./catalogs');

const ONE_HOUR = 60 * 60 * 1000;

/**
 * Aggregate Root: Evento con ubicación en el mapa.
 * Cualquier usuario registrado puede crearlo; si lo crea un editor/admin queda marcado como "oficial".
 */
class ParcheEvent {
  constructor(props) {
    Object.assign(this, props);
  }

  static create({ title, description, category, startsAt, endsAt, address, location, coverUrl, organizer, official }) {
    const start = new Date(startsAt);
    if (Number.isNaN(start.getTime())) throw new DomainError('La fecha de inicio no es válida');
    if (start.getTime() < Date.now() - ONE_HOUR) throw new DomainError('No puedes crear un evento que ya pasó');

    const end = endsAt ? new Date(endsAt) : new Date(start.getTime() + 3 * ONE_HOUR);
    if (end <= start) throw new DomainError('La fecha de fin debe ser posterior a la de inicio');

    if (!EVENT_CATEGORIES.includes(category)) throw new DomainError(`Categoría de evento inválida: ${category}`);
    if (String(title ?? '').trim().length < 5) throw new DomainError('El título del evento es demasiado corto');

    return new ParcheEvent({
      title: String(title).trim(),
      description: String(description ?? '').trim(),
      category,
      startsAt: start,
      endsAt: end,
      address: address ?? null,
      location: new GeoPoint(location),
      coverUrl: coverUrl || null,
      organizer,
      official: Boolean(official),
      stats: { ratingAvg: 0, ratingCount: 0, postsCount: 0 },
    });
  }

  toPersistence() {
    return {
      title: this.title,
      description: this.description,
      category: this.category,
      startsAt: this.startsAt,
      endsAt: this.endsAt,
      address: this.address,
      location: this.location.toGeoJSON(),
      coverUrl: this.coverUrl,
      organizer: this.organizer,
      official: this.official,
      stats: this.stats,
    };
  }
}

module.exports = { ParcheEvent };
