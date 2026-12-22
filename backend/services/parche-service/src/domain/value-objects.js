'use strict';

const { DomainError } = require('@urbano/shared');

/** Value Object: punto geográfico (lat/lng) que sabe convertirse a GeoJSON para MongoDB. */
class GeoPoint {
  constructor({ lat, lng }) {
    const latitude = Number(lat);
    const longitude = Number(lng);
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) throw new DomainError('Latitud inválida');
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) throw new DomainError('Longitud inválida');
    this.lat = latitude;
    this.lng = longitude;
    Object.freeze(this);
  }

  /** GeoJSON usa el orden [longitud, latitud]. */
  toGeoJSON() {
    return { type: 'Point', coordinates: [this.lng, this.lat] };
  }

  static fromGeoJSON(geo) {
    return new GeoPoint({ lng: geo.coordinates[0], lat: geo.coordinates[1] });
  }
}

/** Value Object: calificación de 1 a 5 estrellas. */
class Rating {
  constructor(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 5) throw new DomainError('La calificación debe ser un número entero de 1 a 5');
    this.value = n;
    Object.freeze(this);
  }
}

module.exports = { GeoPoint, Rating };
