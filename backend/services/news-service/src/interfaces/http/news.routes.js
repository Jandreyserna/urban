'use strict';

const express = require('express');
const { validate, paginate, ROLES } = require('@urbano/shared');
const {
  createNewsSchema,
  updateNewsSchema,
  changeStatusSchema,
  listNewsQuerySchema,
  editorListQuerySchema,
  createCategorySchema,
} = require('./schemas');

/** Portal público: solo noticias publicadas. */
function createPublicNewsRouter({ newsService }) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    const query = validate(listNewsQuerySchema, req.query);
    const { page, limit, offset } = paginate(query, { defaultLimit: 12 });
    const result = await newsService.listPublished({ ...query, limit, offset });
    res.json({ ...result, page, limit });
  });

  router.get('/:slug', async (req, res) => {
    res.json(await newsService.getPublished(req.params.slug));
  });

  return router;
}

/** Panel editorial: EDITOR_URBANO (o SUPER_ADMIN). */
function createEditorNewsRouter({ newsService, auth }) {
  const router = express.Router();
  router.use(auth.authenticate(), auth.authorize(ROLES.EDITOR_URBANO));

  router.get('/', async (req, res) => {
    const query = validate(editorListQuerySchema, req.query);
    const { page, limit, offset } = paginate(query, { defaultLimit: 20 });
    const result = await newsService.listForEditor(req.user, { ...query, limit, offset });
    res.json({ ...result, page, limit });
  });

  router.get('/:id', async (req, res) => {
    res.json(await newsService.getForEditor(req.user, req.params.id));
  });

  router.post('/', async (req, res) => {
    const data = validate(createNewsSchema, req.body);
    res.status(201).json(await newsService.create(req.user, data));
  });

  router.put('/:id', async (req, res) => {
    const data = validate(updateNewsSchema, req.body);
    res.json(await newsService.update(req.user, req.params.id, data));
  });

  router.patch('/:id/status', async (req, res) => {
    const { status } = validate(changeStatusSchema, req.body);
    res.json(await newsService.changeStatus(req.user, req.params.id, status));
  });

  router.delete('/:id', async (req, res) => {
    await newsService.remove(req.user, req.params.id);
    res.status(204).end();
  });

  return router;
}

function createCategoriesRouter({ categoryService, auth }) {
  const router = express.Router();

  router.get('/', async (_req, res) => {
    res.json(await categoryService.list());
  });

  router.post('/', auth.authenticate(), auth.authorize(ROLES.SUPER_ADMIN), async (req, res) => {
    const data = validate(createCategorySchema, req.body);
    res.status(201).json(await categoryService.create(data));
  });

  return router;
}

module.exports = { createPublicNewsRouter, createEditorNewsRouter, createCategoriesRouter };
