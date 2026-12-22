/**
 * Prefijos del API Gateway. En desarrollo, `ng serve` redirige /api → http://localhost:8080
 * (ver proxy.conf.json), así que el frontend nunca conoce los puertos internos.
 */
export const API = {
  identity: '/api/identity',
  urbano: '/api/urbano',
  parche: '/api/parche',
  media: '/api/media',
} as const;
