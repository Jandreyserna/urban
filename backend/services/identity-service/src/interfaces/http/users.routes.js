'use strict';

const express = require('express');
const { validate, paginate, ROLES } = require('@urbano/shared');
const { createUserSchema, updateRolesSchema, updateStatusSchema, listUsersQuerySchema } = require('./schemas');

/** Gestión de usuarios: solo SUPER_ADMIN. */
function createUsersRouter({ userAdminService, auth }) {
  const router = express.Router();
  router.use(auth.authenticate(), auth.authorize(ROLES.SUPER_ADMIN));

  router.get('/', async (req, res) => {
    const query = validate(listUsersQuerySchema, req.query);
    const { page, limit, offset } = paginate(query, { defaultLimit: 20 });
    const result = await userAdminService.list({ ...query, limit, offset });
    res.json({ ...result, page, limit });
  });

  router.post('/', async (req, res) => {
    const data = validate(createUserSchema, req.body);
    res.status(201).json(await userAdminService.create(data));
  });

  router.patch('/:id/roles', async (req, res) => {
    const { roles } = validate(updateRolesSchema, req.body);
    res.json(await userAdminService.updateRoles(req.user, req.params.id, roles));
  });

  router.patch('/:id/status', async (req, res) => {
    const { status } = validate(updateStatusSchema, req.body);
    res.json(await userAdminService.changeStatus(req.user, req.params.id, status));
  });

  return router;
}

function createRolesRouter({ userAdminService, auth }) {
  const router = express.Router();
  router.get('/', auth.authenticate(), auth.authorize(ROLES.SUPER_ADMIN), (_req, res) => {
    res.json(userAdminService.listRoles());
  });
  return router;
}

module.exports = { createUsersRouter, createRolesRouter };
