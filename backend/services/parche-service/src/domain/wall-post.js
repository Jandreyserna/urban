'use strict';

const { DomainError } = require('@urbano/shared');
const { Rating } = require('./value-objects');
const { WALL_TARGETS } = require('./catalogs');

/**
 * Entidad: Instantánea en el muro de un sitio o evento.
 * Regla: debe traer foto o comentario, y siempre una calificación 1–5.
 * Guarda datos desnormalizados del autor y del destino para leer el muro sin joins.
 */
class WallPost {
  constructor(props) {
    Object.assign(this, props);
  }

  static create({ target, author, photoUrl, thumbUrl, comment, rating }) {
    if (!Object.values(WALL_TARGETS).includes(target.type)) throw new DomainError('Tipo de muro inválido');
    const cleanComment = String(comment ?? '').trim();
    if (!photoUrl && cleanComment.length === 0) {
      throw new DomainError('Tu instantánea debe tener una foto o un comentario');
    }
    return new WallPost({
      target,
      author,
      photoUrl: photoUrl || null,
      thumbUrl: thumbUrl || photoUrl || null,
      comment: cleanComment,
      rating: new Rating(rating).value,
    });
  }

  toPersistence() {
    return {
      target: this.target,
      author: this.author,
      photoUrl: this.photoUrl,
      thumbUrl: this.thumbUrl,
      comment: this.comment,
      rating: this.rating,
    };
  }
}

module.exports = { WallPost };
