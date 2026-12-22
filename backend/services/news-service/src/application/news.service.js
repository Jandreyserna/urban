'use strict';

const { NotFoundError, ForbiddenError, ValidationError } = require('@urbano/shared');
const { News, NEWS_STATUS } = require('../domain/news');

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Casos de uso de noticias: lectura pública (portal) y gestión editorial.
 */
class NewsService {
  constructor({ newsRepository, categoryRepository, auth, config }) {
    this.newsRepository = newsRepository;
    this.categoryRepository = categoryRepository;
    this.auth = auth;
    this.timezoneOffset = config.timezoneOffset;
  }

  // ---------- Portal público ----------

  /** Filtra por día exacto (date) o por rango (from/to) en la zona horaria editorial. */
  async listPublished({ date, from, to, category, q, featured, limit, offset }) {
    let range = {};
    if (date) {
      const start = this.#startOfDay(date);
      range = { start, end: new Date(start.getTime() + DAY_MS) };
    } else if (from || to) {
      range = {
        start: from ? this.#startOfDay(from) : undefined,
        end: to ? new Date(this.#startOfDay(to).getTime() + DAY_MS) : undefined,
      };
    }
    return this.newsRepository.searchPublished({ ...range, category, q, featured, limit, offset });
  }

  async getPublished(slug) {
    const news = await this.newsRepository.findPublishedBySlug(slug);
    if (!news) throw new NotFoundError('Noticia');
    await this.newsRepository.incrementViews(news.id);
    return { ...news, views: news.views + 1 };
  }

  // ---------- Panel editorial ----------

  /** Un editor ve sus noticias; el SUPER_ADMIN ve todas. */
  listForEditor(user, { status, limit, offset }) {
    const authorId = this.auth.isAdmin(user) ? undefined : user.id;
    return this.newsRepository.searchForEditor({ authorId, status, limit, offset });
  }

  async getForEditor(user, id) {
    await this.#getEditable(user, id);
    return this.newsRepository.findViewById(id);
  }

  async create(user, data) {
    await this.#assertCategoryExists(data.categoryId);
    const news = News.create({ ...data, author: { id: user.id, name: user.name } });
    await this.newsRepository.save(news);
    return this.newsRepository.findViewById(news.id);
  }

  async update(user, id, data) {
    const news = await this.#getEditable(user, id);
    if (data.categoryId !== undefined) await this.#assertCategoryExists(data.categoryId);
    news.edit(data);
    if (data.status === NEWS_STATUS.PUBLISHED) news.publish();
    if (data.status === NEWS_STATUS.DRAFT) news.unpublish();
    await this.newsRepository.save(news);
    return this.newsRepository.findViewById(id);
  }

  async changeStatus(user, id, status) {
    const news = await this.#getEditable(user, id);
    if (status === NEWS_STATUS.PUBLISHED) news.publish();
    else news.unpublish();
    await this.newsRepository.save(news);
    return this.newsRepository.findViewById(id);
  }

  async remove(user, id) {
    await this.#getEditable(user, id);
    await this.newsRepository.delete(id);
  }

  // ---------- Privados ----------

  async #getEditable(user, id) {
    const news = await this.newsRepository.findById(id);
    if (!news) throw new NotFoundError('Noticia', id);
    if (!news.isOwnedBy(user.id) && !this.auth.isAdmin(user)) {
      throw new ForbiddenError('Solo el autor o un super administrador puede modificar esta noticia');
    }
    return news;
  }

  async #assertCategoryExists(categoryId) {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) throw new ValidationError('La categoría seleccionada no existe', [{ field: 'categoryId', message: 'No existe' }]);
  }

  #startOfDay(isoDate) {
    return new Date(`${isoDate}T00:00:00${this.timezoneOffset}`);
  }
}

module.exports = { NewsService };
