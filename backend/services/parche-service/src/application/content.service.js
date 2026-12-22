'use strict';

const { NotFoundError, ForbiddenError, ROLES } = require('@urbano/shared');
const { EntertainmentContent } = require('../domain/content');

/** Contenido de entretenimiento (historias, memes, videos, planes) de los editores de Parche. */
class ContentService {
  constructor({ contentRepository, auth }) {
    this.contentRepository = contentRepository;
    this.auth = auth;
  }

  list(filters) {
    return this.contentRepository.list(filters);
  }

  async get(id) {
    const content = await this.contentRepository.findById(id);
    if (!content) throw new NotFoundError('Contenido', id);
    return content;
  }

  create(user, data) {
    const content = EntertainmentContent.create({ ...data, author: { id: user.id, name: user.name } });
    return this.contentRepository.create(content);
  }

  async remove(user, id) {
    const content = await this.get(id);
    const canManage = content.author.id === user.id || user.roles.includes(ROLES.EDITOR_PARCHE) || this.auth.isAdmin(user);
    if (!canManage) throw new ForbiddenError('No puedes eliminar este contenido');
    await this.contentRepository.delete(id);
  }
}

module.exports = { ContentService };
