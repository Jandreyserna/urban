'use strict';

const { isValidObjectId } = require('mongoose');
const { ContentModel } = require('../database/models');
const { toContentView } = require('./mappers');

class MongoContentRepository {
  async create(content) {
    const doc = await ContentModel.create(content.toPersistence());
    return toContentView(doc.toObject());
  }

  async findById(id) {
    if (!isValidObjectId(id)) return null;
    return toContentView(await ContentModel.findById(id).lean());
  }

  async delete(id) {
    await ContentModel.deleteOne({ _id: id });
  }

  async list({ type, limit, offset }) {
    const filter = type ? { type } : {};
    const [items, total] = await Promise.all([
      ContentModel.find(filter).sort({ createdAt: -1 }).skip(offset).limit(limit).lean(),
      ContentModel.countDocuments(filter),
    ]);
    return { items: items.map(toContentView), total };
  }

  count() {
    return ContentModel.estimatedDocumentCount();
  }
}

module.exports = { MongoContentRepository };
