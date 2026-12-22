'use strict';

/** "¡Qué Pasó en Pereira!" → "que-paso-en-pereira" */
function slugify(text, maxLength = 80) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/g, '');
}

module.exports = { slugify };
