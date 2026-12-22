'use strict';

const { createContainer, asClass, asValue, InjectionMode } = require('awilix');
const { createAuth } = require('@urbano/shared');
const { MariaDbNewsRepository } = require('./infrastructure/repositories/mariadb-news.repository');
const { MariaDbCategoryRepository } = require('./infrastructure/repositories/mariadb-category.repository');
const { NewsService } = require('./application/news.service');
const { CategoryService } = require('./application/category.service');

/** Composition Root del news-service (inyección de dependencias con Awilix). */
function buildContainer({ config, logger, db }) {
  const container = createContainer({ injectionMode: InjectionMode.PROXY });

  container.register({
    config: asValue(config),
    logger: asValue(logger),
    db: asValue(db),
    auth: asValue(createAuth({ secret: config.jwtSecret })),

    newsRepository: asClass(MariaDbNewsRepository).singleton(),
    categoryRepository: asClass(MariaDbCategoryRepository).singleton(),

    newsService: asClass(NewsService).singleton(),
    categoryService: asClass(CategoryService).singleton(),
  });

  return container;
}

module.exports = { buildContainer };
