'use strict';

const { createContainer, asClass, asValue, InjectionMode } = require('awilix');
const { createAuth } = require('@urbano/shared');
const { MongoPlaceRepository } = require('./infrastructure/repositories/mongo-place.repository');
const { MongoEventRepository } = require('./infrastructure/repositories/mongo-event.repository');
const { MongoWallPostRepository } = require('./infrastructure/repositories/mongo-wall-post.repository');
const { MongoProfileRepository } = require('./infrastructure/repositories/mongo-profile.repository');
const { MongoContentRepository } = require('./infrastructure/repositories/mongo-content.repository');
const { PlaceService } = require('./application/place.service');
const { EventService } = require('./application/event.service');
const { WallService } = require('./application/wall.service');
const { ProfileService } = require('./application/profile.service');
const { ContentService } = require('./application/content.service');
const { ExploreService } = require('./application/explore.service');

/** Composition Root del parche-service. */
function buildContainer({ config, logger, connection }) {
  const container = createContainer({ injectionMode: InjectionMode.PROXY });

  container.register({
    config: asValue(config),
    logger: asValue(logger),
    connection: asValue(connection),
    auth: asValue(createAuth({ secret: config.jwtSecret })),

    // Repositorios (MongoDB)
    placeRepository: asClass(MongoPlaceRepository).singleton(),
    eventRepository: asClass(MongoEventRepository).singleton(),
    wallPostRepository: asClass(MongoWallPostRepository).singleton(),
    profileRepository: asClass(MongoProfileRepository).singleton(),
    contentRepository: asClass(MongoContentRepository).singleton(),

    // Servicios de aplicación
    placeService: asClass(PlaceService).singleton(),
    eventService: asClass(EventService).singleton(),
    wallService: asClass(WallService).singleton(),
    profileService: asClass(ProfileService).singleton(),
    contentService: asClass(ContentService).singleton(),
    exploreService: asClass(ExploreService).singleton(),
  });

  return container;
}

module.exports = { buildContainer };
