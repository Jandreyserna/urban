'use strict';

const { DomainError } = require('@urbano/shared');
const { CONTENT_TYPES } = require('./catalogs');

/** Entidad: pieza de contenido de entretenimiento publicada por un editor de Parche. */
class EntertainmentContent {
  constructor(props) {
    Object.assign(this, props);
  }

  static create({ title, body, type, mediaUrl, thumbUrl, videoUrl, tags, author }) {
    if (!CONTENT_TYPES.includes(type)) throw new DomainError(`Tipo de contenido inválido: ${type}`);
    if (String(title ?? '').trim().length < 3) throw new DomainError('El título es demasiado corto');
    if (type === 'VIDEO' && !videoUrl) throw new DomainError('Un contenido de tipo VIDEO necesita el enlace del video');
    if (type === 'MEME' && !mediaUrl) throw new DomainError('Un meme necesita una imagen');

    return new EntertainmentContent({
      title: String(title).trim(),
      body: String(body ?? '').trim(),
      type,
      mediaUrl: mediaUrl || null,
      thumbUrl: thumbUrl || mediaUrl || null,
      videoUrl: videoUrl || null,
      tags: [...new Set((tags ?? []).map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 10),
      author,
    });
  }

  toPersistence() {
    return {
      title: this.title,
      body: this.body,
      type: this.type,
      mediaUrl: this.mediaUrl,
      thumbUrl: this.thumbUrl,
      videoUrl: this.videoUrl,
      tags: this.tags,
      author: this.author,
    };
  }
}

module.exports = { EntertainmentContent };
