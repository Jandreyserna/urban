'use strict';

const { News } = require('../../domain/news');

const VIEW_SELECT = `
  SELECT n.id, n.slug, n.title, n.summary, n.body, n.cover_image_url, n.status, n.featured, n.views,
         n.author_id, n.author_name, n.published_at, n.created_at, n.updated_at,
         c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
         c.color AS category_color, c.emoji AS category_emoji
  FROM news n
  JOIN categories c ON c.id = n.category_id`;

/** Read model: lo que consume el frontend. */
function toView(row, { withBody = true } = {}) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    ...(withBody ? { body: row.body } : {}),
    coverImageUrl: row.cover_image_url,
    status: row.status,
    featured: Boolean(row.featured),
    views: row.views,
    author: { id: row.author_id, name: row.author_name },
    category: {
      id: row.category_id,
      name: row.category_name,
      slug: row.category_slug,
      color: row.category_color,
      emoji: row.category_emoji,
    },
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toDomain(row) {
  return new News({
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    body: row.body,
    coverImageUrl: row.cover_image_url,
    categoryId: row.category_id,
    authorId: row.author_id,
    authorName: row.author_name,
    status: row.status,
    featured: Boolean(row.featured),
    views: row.views,
    publishedAt: row.published_at,
    createdAt: row.created_at,
  });
}

/** Repository de noticias sobre MariaDB (lado comandos + lado consultas). */
class MariaDbNewsRepository {
  constructor({ db }) {
    this.db = db;
  }

  // ----- Comandos -----

  async findById(id) {
    const [rows] = await this.db.query('SELECT * FROM news WHERE id = ?', [id]);
    return rows[0] ? toDomain(rows[0]) : null;
  }

  async save(news) {
    await this.db.query(
      `INSERT INTO news (id, slug, title, summary, body, cover_image_url, category_id, author_id, author_name,
                         status, featured, views, published_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title), summary = VALUES(summary), body = VALUES(body),
         cover_image_url = VALUES(cover_image_url), category_id = VALUES(category_id),
         status = VALUES(status), featured = VALUES(featured), published_at = VALUES(published_at)`,
      [
        news.id,
        news.slug,
        news.title,
        news.summary,
        news.body,
        news.coverImageUrl,
        news.categoryId,
        news.authorId,
        news.authorName,
        news.status,
        news.featured ? 1 : 0,
        news.views,
        news.publishedAt,
        news.createdAt,
      ],
    );
  }

  async delete(id) {
    await this.db.query('DELETE FROM news WHERE id = ?', [id]);
  }

  async incrementViews(id) {
    await this.db.query('UPDATE news SET views = views + 1 WHERE id = ?', [id]);
  }

  // ----- Consultas -----

  async searchPublished({ start, end, category, q, featured, limit, offset }) {
    const where = ["n.status = 'PUBLISHED'"];
    const params = [];
    if (start) {
      where.push('n.published_at >= ?');
      params.push(start);
    }
    if (end) {
      where.push('n.published_at < ?');
      params.push(end);
    }
    if (category) {
      where.push('c.slug = ?');
      params.push(category);
    }
    if (q) {
      where.push('(n.title LIKE ? OR n.summary LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (featured) where.push('n.featured = 1');
    return this.#paged(where, params, 'n.published_at DESC', limit, offset);
  }

  async searchForEditor({ authorId, status, limit, offset }) {
    const where = [];
    const params = [];
    if (authorId) {
      where.push('n.author_id = ?');
      params.push(authorId);
    }
    if (status) {
      where.push('n.status = ?');
      params.push(status);
    }
    return this.#paged(where, params, 'n.updated_at DESC', limit, offset);
  }

  async findPublishedBySlug(slug) {
    const [rows] = await this.db.query(`${VIEW_SELECT} WHERE n.slug = ? AND n.status = 'PUBLISHED'`, [slug]);
    return rows[0] ? toView(rows[0]) : null;
  }

  async findViewById(id) {
    const [rows] = await this.db.query(`${VIEW_SELECT} WHERE n.id = ?`, [id]);
    return rows[0] ? toView(rows[0]) : null;
  }

  async count() {
    const [[{ total }]] = await this.db.query('SELECT COUNT(*) AS total FROM news');
    return Number(total);
  }

  async #paged(where, params, orderBy, limit, offset) {
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await this.db.query(`${VIEW_SELECT} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`, [
      ...params,
      limit,
      offset,
    ]);
    const [[{ total }]] = await this.db.query(
      `SELECT COUNT(*) AS total FROM news n JOIN categories c ON c.id = n.category_id ${whereSql}`,
      params,
    );
    return { items: rows.map((r) => toView(r, { withBody: false })), total: Number(total) };
  }
}

module.exports = { MariaDbNewsRepository };
