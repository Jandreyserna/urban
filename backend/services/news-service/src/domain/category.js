'use strict';

const { DomainError, slugify } = require('@urbano/shared');

/** Entidad Categoría (tipo de noticia). Color y emoji alimentan la identidad visual del frontend. */
class Category {
  constructor({ id, name, slug, color, emoji }) {
    this.id = id;
    this.name = name;
    this.slug = slug;
    this.color = color;
    this.emoji = emoji ?? null;
  }

  static create({ name, color = '#5B4BA0', emoji }) {
    const cleanName = String(name ?? '').trim();
    if (cleanName.length < 3) throw new DomainError('El nombre de la categoría debe tener al menos 3 caracteres');
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) throw new DomainError('El color debe ser hexadecimal, p. ej. #5B4BA0');
    return new Category({ id: null, name: cleanName, slug: slugify(cleanName, 60), color, emoji });
  }
}

module.exports = { Category };
