'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { requestId, createErrorHandler, notFoundHandler } = require('@urbano/shared');

/**
 * Patrón API Gateway.
 * - Único punto de entrada para el frontend (/api/...).
 * - Responsabilidades transversales: CORS, cabeceras de seguridad, rate limiting y request-id.
 * - NO contiene lógica de negocio ni parsea cuerpos: hace streaming de la petición al servicio
 *   (importante para las subidas de archivos).
 */
function createApp({ config, logger }) {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestId);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: config.corsOrigins, exposedHeaders: ['x-request-id', 'location'] }));

  const tooManyRequests = (req, res) =>
    res.status(429).json({
      error: { code: 'TOO_MANY_REQUESTS', message: 'Demasiadas peticiones, espera un momento', requestId: req.id },
    });

  app.use(
    '/api',
    rateLimit({ windowMs: config.rateLimit.windowMs, limit: config.rateLimit.max, handler: tooManyRequests }),
  );
  // Límite más estricto para login/registro (fuerza bruta)
  app.use(
    '/api/identity/auth',
    rateLimit({ windowMs: config.rateLimit.windowMs, limit: config.rateLimit.authMax, handler: tooManyRequests }),
  );

  /** Salud agregada de todos los microservicios. */
  app.get('/api/health', async (_req, res) => {
    const checks = await Promise.all(
      config.routes.map(async ({ name, target }) => {
        try {
          const response = await fetch(`${target}/health`, { signal: AbortSignal.timeout(2000) });
          return { name, status: response.ok ? 'up' : 'down', details: await response.json().catch(() => null) };
        } catch (err) {
          return { name, status: 'down', error: err.message };
        }
      }),
    );
    const healthy = checks.every((c) => c.status === 'up');
    res.status(healthy ? 200 : 503).json({ status: healthy ? 'ok' : 'degraded', services: checks });
  });

  for (const route of config.routes) {
    app.use(
      route.prefix,
      createProxyMiddleware({
        target: route.target,
        changeOrigin: true,
        xfwd: true,
        on: {
          error: (err, req, res) => {
            logger.error(`No se pudo contactar a ${route.name}`, { requestId: req.id, error: err.message });
            if (res.headersSent || typeof res.status !== 'function') return;
            res.status(502).json({
              error: {
                code: 'BAD_GATEWAY',
                message: `El servicio ${route.name} no está disponible en este momento`,
                requestId: req.id,
              },
            });
          },
        },
      }),
    );
  }

  app.use(notFoundHandler);
  app.use(createErrorHandler({ logger }));
  return app;
}

module.exports = { createApp };
