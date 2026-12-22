'use strict';

/** Consulta combinada para el mapa: todos los sitios y los eventos próximos. */
class ExploreService {
  constructor({ placeRepository, eventRepository }) {
    this.placeRepository = placeRepository;
    this.eventRepository = eventRepository;
  }

  async map() {
    const [places, events] = await Promise.all([
      this.placeRepository.listForMap(),
      this.eventRepository.listUpcomingForMap(),
    ]);
    return { places, events };
  }
}

module.exports = { ExploreService };
