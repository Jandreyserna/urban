'use strict';

const express = require('express');
const { validate, paginate, ROLES } = require('@urbano/shared');
const { WALL_TARGETS } = require('../../domain/catalogs');
const s = require('./schemas');

/** Añade GET/POST /:id/wall a un router de sitios o eventos. */
function mountWall(router, type, { wallService, auth }) {
  router.get('/:id/wall', async (req, res) => {
    const { page, limit, offset } = paginate(validate(s.wallQuerySchema, req.query), { defaultLimit: 20 });
    const result = await wallService.list(type, req.params.id, { limit, offset });
    res.json({ ...result, page, limit });
  });

  router.post('/:id/wall', auth.authenticate(), async (req, res) => {
    const data = validate(s.createWallPostSchema, req.body);
    res.status(201).json(await wallService.publish(req.user, type, req.params.id, data));
  });
}

function createPlacesRouter(deps) {
  const { placeService, auth } = deps;
  const router = express.Router();
  const canEdit = [auth.authenticate(), auth.authorize(ROLES.EDITOR_PARCHE)];

  router.get('/', async (req, res) => {
    const query = validate(s.listPlacesQuerySchema, req.query);
    const { page, limit, offset } = paginate(query, { defaultLimit: 12 });
    res.json({ ...(await placeService.list({ ...query, limit, offset })), page, limit });
  });
  router.get('/:id', async (req, res) => res.json(await placeService.get(req.params.id)));
  router.post('/', ...canEdit, async (req, res) => {
    res.status(201).json(await placeService.create(req.user, validate(s.createPlaceSchema, req.body)));
  });
  router.put('/:id', ...canEdit, async (req, res) => {
    res.json(await placeService.update(req.user, req.params.id, validate(s.updatePlaceSchema, req.body)));
  });
  router.delete('/:id', ...canEdit, async (req, res) => {
    await placeService.remove(req.user, req.params.id);
    res.status(204).end();
  });

  mountWall(router, WALL_TARGETS.PLACE, deps);
  return router;
}

function createEventsRouter(deps) {
  const { eventService, auth } = deps;
  const router = express.Router();

  router.get('/', async (req, res) => {
    const query = validate(s.listEventsQuerySchema, req.query);
    const { page, limit, offset } = paginate(query, { defaultLimit: 12 });
    res.json({ ...(await eventService.list({ ...query, limit, offset })), page, limit });
  });
  router.get('/:id', async (req, res) => res.json(await eventService.get(req.params.id)));
  router.post('/', auth.authenticate(), async (req, res) => {
    res.status(201).json(await eventService.create(req.user, validate(s.createEventSchema, req.body)));
  });
  router.delete('/:id', auth.authenticate(), async (req, res) => {
    await eventService.remove(req.user, req.params.id);
    res.status(204).end();
  });

  mountWall(router, WALL_TARGETS.EVENT, deps);
  return router;
}

function createWallRouter({ wallService, auth }) {
  const router = express.Router();
  router.delete('/:postId', auth.authenticate(), async (req, res) => {
    await wallService.remove(req.user, req.params.postId);
    res.status(204).end();
  });
  return router;
}

function createProfilesRouter({ profileService, auth }) {
  const router = express.Router();
  router.get('/me', auth.authenticate(), async (req, res) => res.json(await profileService.getMine(req.user)));
  router.put('/me', auth.authenticate(), async (req, res) => {
    res.json(await profileService.updateMine(req.user, validate(s.updateProfileSchema, req.body)));
  });
  router.get('/:userId', async (req, res) => res.json(await profileService.getPublic(req.params.userId)));
  return router;
}

function createContentsRouter({ contentService, auth }) {
  const router = express.Router();
  router.get('/', async (req, res) => {
    const query = validate(s.listContentQuerySchema, req.query);
    const { page, limit, offset } = paginate(query, { defaultLimit: 12 });
    res.json({ ...(await contentService.list({ ...query, limit, offset })), page, limit });
  });
  router.get('/:id', async (req, res) => res.json(await contentService.get(req.params.id)));
  router.post('/', auth.authenticate(), auth.authorize(ROLES.EDITOR_PARCHE), async (req, res) => {
    res.status(201).json(await contentService.create(req.user, validate(s.createContentSchema, req.body)));
  });
  router.delete('/:id', auth.authenticate(), auth.authorize(ROLES.EDITOR_PARCHE), async (req, res) => {
    await contentService.remove(req.user, req.params.id);
    res.status(204).end();
  });
  return router;
}

function createExploreRouter({ exploreService }) {
  const router = express.Router();
  router.get('/', async (_req, res) => res.json(await exploreService.map()));
  return router;
}

module.exports = {
  createPlacesRouter,
  createEventsRouter,
  createWallRouter,
  createProfilesRouter,
  createContentsRouter,
  createExploreRouter,
};
