'use strict';

/** Normaliza page/limit de la query string con límites seguros. */
function paginate({ page, limit } = {}, { defaultLimit = 12, maxLimit = 50 } = {}) {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(maxLimit, Math.max(1, Number.parseInt(limit, 10) || defaultLimit));
  return { page: safePage, limit: safeLimit, offset: (safePage - 1) * safeLimit };
}

module.exports = { paginate };
