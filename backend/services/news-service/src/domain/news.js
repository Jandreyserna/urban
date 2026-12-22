'use strict';

const { randomUUID } = require('node:crypto');
const { DomainError, slugify } = require('@urbano/shared');

const NEWS_STATUS = Object.freeze({ DRAFT: 'DRAFT', PUBLISHED: 'PUBLISHED' });

/**
 * Aggregate Root: Noticia de El Urbano.
 * Ciclo de vida: DRAFT (borrador) ⇄ PUBLISHED (publicada). El slug se genera una vez
 * y no cambia aunque se edite el título, para no romper enlaces compartidos.
 */
class News {
  constructor(props) {
    this.id = props.id;
    this.slug = props.slug;
    this.title = props.title;
    this.summary = props.summary;
    this.body = props.body;
    this.coverImageUrl = props.coverImageUrl ?? null;
    this.categoryId = props.categoryId;
    this.authorId = props.authorId;
    this.authorName = props.authorName;
    this.status = props.status ?? NEWS_STATUS.DRAFT;
    this.featured = Boolean(props.featured);
    this.views = props.views ?? 0;
    this.publishedAt = props.publishedAt ?? null;
    this.createdAt = props.createdAt ?? new Date();
  }

  static create({ title, summary, body, coverImageUrl, categoryId, featured, status, author }) {
    const news = new News({
      id: randomUUID(),
      slug: `${slugify(title, 80)}-${randomUUID().slice(0, 6)}`,
      authorId: author.id,
      authorName: author.name,
      status: NEWS_STATUS.DRAFT,
    });
    news.edit({ title, summary, body, coverImageUrl, categoryId, featured });
    if (status === NEWS_STATUS.PUBLISHED) news.publish();
    return news;
  }

  edit({ title, summary, body, coverImageUrl, categoryId, featured }) {
    if (title !== undefined) {
      if (String(title).trim().length < 5) throw new DomainError('El título debe tener al menos 5 caracteres');
      this.title = String(title).trim();
    }
    if (summary !== undefined) this.summary = String(summary).trim();
    if (body !== undefined) {
      if (String(body).trim().length < 20) throw new DomainError('El cuerpo de la noticia es demasiado corto');
      this.body = String(body).trim();
    }
    if (coverImageUrl !== undefined) this.coverImageUrl = coverImageUrl || null;
    if (categoryId !== undefined) this.categoryId = categoryId;
    if (featured !== undefined) this.featured = Boolean(featured);
  }

  publish() {
    if (this.status === NEWS_STATUS.PUBLISHED) return;
    this.status = NEWS_STATUS.PUBLISHED;
    this.publishedAt = new Date();
  }

  unpublish() {
    this.status = NEWS_STATUS.DRAFT;
  }

  isOwnedBy(userId) {
    return this.authorId === userId;
  }
}

module.exports = { News, NEWS_STATUS };
