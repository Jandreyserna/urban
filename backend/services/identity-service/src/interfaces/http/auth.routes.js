'use strict';

const express = require('express');
const { validate } = require('@urbano/shared');
const { registerSchema, loginSchema } = require('./schemas');

/**
 * Adaptador HTTP de entrada: traduce peticiones a llamadas de casos de uso.
 * Express 5 propaga automáticamente los errores de handlers async al error-handler.
 */
function createAuthRouter({ authService, auth }) {
  const router = express.Router();

  router.post('/register', async (req, res) => {
    const data = validate(registerSchema, req.body);
    res.status(201).json(await authService.register(data));
  });

  router.post('/login', async (req, res) => {
    const data = validate(loginSchema, req.body);
    res.json(await authService.login(data));
  });

  router.get('/me', auth.authenticate(), async (req, res) => {
    res.json(await authService.me(req.user.id));
  });

  return router;
}

module.exports = { createAuthRouter };
