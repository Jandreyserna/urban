'use strict';

const { DomainError, slugify } = require('@urbano/shared');
const { GeoPoint } = require('./value-objects');
const { PLACE_CATEGORIES } = require('./catalogs');

/**
 * Aggregate Root: Sitio turístico.
 * Las estadísticas (promedio de calificación, cantidad de instantáneas) se recalculan
 * a partir de su muro; nunca se editan a mano.
 */
class Place {
  constructor(props) {
    Object.assign(this, props);
  }

  static create({ name, description, category, address, municipality, location, coverUrl, createdBy }) {
    const place = new Place({
      stats: { ratingAvg: 0, ratingCount: 0, postsCount: 0 },
      createdBy,
    });
    place.edit({ name, description, category, address, municipality, location, coverUrl });
    return place;
  }

  edit({ name, description, category, address, municipality, location, coverUrl }) {
    if (name !== undefined) {
      if (String(name).trim().length < 3) throw new DomainError('El nombre del sitio es demasiado corto');
      this.name = String(name).trim();
      this.slug = slugify(this.name);
    }
    if (description !== undefined) this.description = String(description).trim();
    if (category !== undefined) {
      if (!PLACE_CATEGORIES.includes(category)) throw new DomainError(`Categoría de sitio inválida: ${category}`);
      this.category = category;
    }
    if (address !== undefined) this.address = address;
    if (municipality !== undefined) this.municipality = municipality;
    if (location !== undefined) this.location = new GeoPoint(location);
    if (coverUrl !== undefined) this.coverUrl = coverUrl || null;
  }

  toPersistence() {
    return {
      name: this.name,
      slug: this.slug,
      description: this.description,
      category: this.category,
      address: this.address,
      municipality: this.municipality,
      location: this.location?.toGeoJSON(),
      coverUrl: this.coverUrl,
      ...(this.stats ? { stats: this.stats } : {}),
      ...(this.createdBy ? { createdBy: this.createdBy } : {}),
    };
  }
}

module.exports = { Place };
