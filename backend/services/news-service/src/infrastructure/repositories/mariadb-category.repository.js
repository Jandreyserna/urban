'use strict';

function toView(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    color: row.color,
    emoji: row.emoji,
    ...(row.published_count !== undefined ? { publishedCount: Number(row.published_count) } : {}),
  };
}

class MariaDbCategoryRepository {
  constructor({ db }) {
    this.db = db;
  }

  async listWithCounts() {
    const [rows] = await this.db.query(
      `SELECT c.*, COUNT(n.id) AS published_count
       FROM categories c
       LEFT JOIN news n ON n.category_id = c.id AND n.status = 'PUBLISHED'
       GROUP BY c.id
       ORDER BY c.name`,
    );
    return rows.map(toView);
  }

  async findById(id) {
    const [rows] = await this.db.query('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0] ? toView(rows[0]) : null;
  }

  async create(category) {
    const [result] = await this.db.query('INSERT INTO categories (name, slug, color, emoji) VALUES (?, ?, ?, ?)', [
      category.name,
      category.slug,
      category.color,
      category.emoji,
    ]);
    return this.findById(result.insertId);
  }

  async count() {
    const [[{ total }]] = await this.db.query('SELECT COUNT(*) AS total FROM categories');
    return Number(total);
  }
}

module.exports = { MariaDbCategoryRepository };
