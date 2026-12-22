'use strict';

const { Types, isValidObjectId } = require('mongoose');
const { WallPostModel } = require('../database/models');
const { toWallPostView } = require('./mappers');

class MongoWallPostRepository {
  async create(post) {
    const doc = await WallPostModel.create(post.toPersistence());
    return toWallPostView(doc.toObject());
  }

  async findById(id) {
    if (!isValidObjectId(id)) return null;
    return toWallPostView(await WallPostModel.findById(id).lean());
  }

  async delete(id) {
    await WallPostModel.deleteOne({ _id: id });
  }

  async deleteByTarget(type, targetId) {
    await WallPostModel.deleteMany({ 'target.type': type, 'target.id': targetId });
  }

  async listByTarget(type, targetId, { limit, offset }) {
    const filter = { 'target.type': type, 'target.id': targetId };
    const [items, total] = await Promise.all([
      WallPostModel.find(filter).sort({ createdAt: -1 }).skip(offset).limit(limit).lean(),
      WallPostModel.countDocuments(filter),
    ]);
    return { items: items.map(toWallPostView), total };
  }

  async listByAuthor(userId, { limit }) {
    const items = await WallPostModel.find({ 'author.id': userId }).sort({ createdAt: -1 }).limit(limit).lean();
    return items.map(toWallPostView);
  }

  /** Agregación: promedio y cantidad de calificaciones de un muro. */
  async statsForTarget(type, targetId) {
    const [result] = await WallPostModel.aggregate([
      { $match: { 'target.type': type, 'target.id': new Types.ObjectId(String(targetId)) } },
      { $group: { _id: null, ratingAvg: { $avg: '$rating' }, ratingCount: { $sum: 1 } } },
    ]);
    const ratingAvg = result ? Math.round(result.ratingAvg * 10) / 10 : 0;
    const count = result ? result.ratingCount : 0;
    return { ratingAvg, ratingCount: count, postsCount: count };
  }

  /** Estadísticas del perfil: instantáneas y lugares/eventos distintos visitados. */
  async authorStats(userId) {
    const [result] = await WallPostModel.aggregate([
      { $match: { 'author.id': userId } },
      {
        $group: {
          _id: null,
          posts: { $sum: 1 },
          places: { $addToSet: { $cond: [{ $eq: ['$target.type', 'PLACE'] }, '$target.id', '$$REMOVE'] } },
          events: { $addToSet: { $cond: [{ $eq: ['$target.type', 'EVENT'] }, '$target.id', '$$REMOVE'] } },
        },
      },
    ]);
    return {
      postsCount: result?.posts ?? 0,
      placesVisited: result?.places.length ?? 0,
      eventsAttended: result?.events.length ?? 0,
    };
  }

  /** Mantiene consistentes los datos desnormalizados del autor cuando edita su perfil. */
  async updateAuthorSnapshot(userId, { name, avatarUrl }) {
    await WallPostModel.updateMany({ 'author.id': userId }, { $set: { 'author.name': name, 'author.avatarUrl': avatarUrl } });
  }
}

module.exports = { MongoWallPostRepository };
