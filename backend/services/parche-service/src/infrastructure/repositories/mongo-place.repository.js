'use strict';

const { isValidObjectId } = require('mongoose');
const { PlaceModel } = require('../database/models');
const { Place } = require('../../domain/place');
const { GeoPoint } = require('../../domain/value-objects');
const { toPlaceView } = require('./mappers');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class MongoPlaceRepository {
  async create(place) {
    const doc = await PlaceModel.create(place.toPersistence());
    return toPlaceView(doc.toObject());
  }

  /** Reconstituye el agregado para modificarlo. */
  async findEntityById(id) {
    if (!isValidObjectId(id)) return null;
    const doc = await PlaceModel.findById(id).lean();
    if (!doc) return null;
    return new Place({ ...doc, id: String(doc._id), location: GeoPoint.fromGeoJSON(doc.location) });
  }

  async findById(id) {
    if (!isValidObjectId(id)) return null;
    return toPlaceView(await PlaceModel.findById(id).lean());
  }

  async update(id, place) {
    const { stats, createdBy, ...fields } = place.toPersistence();
    const doc = await PlaceModel.findByIdAndUpdate(id, { $set: fields }, { returnDocument: 'after' }).lean();
    return toPlaceView(doc);
  }

  async delete(id) {
    await PlaceModel.deleteOne({ _id: id });
  }

  async updateStats(id, stats) {
    await PlaceModel.updateOne({ _id: id }, { $set: { stats } });
  }

  async list({ category, q, limit, offset }) {
    const filter = {};
    if (category) filter.category = category;
    if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
    const [items, total] = await Promise.all([
      PlaceModel.find(filter).sort({ 'stats.ratingAvg': -1, createdAt: -1 }).skip(offset).limit(limit).lean(),
      PlaceModel.countDocuments(filter),
    ]);
    return { items: items.map(toPlaceView), total };
  }

  async listForMap() {
    const items = await PlaceModel.find({}, { name: 1, category: 1, location: 1, coverUrl: 1, stats: 1 }).lean();
    return items.map(toPlaceView);
  }

  count() {
    return PlaceModel.estimatedDocumentCount();
  }
}

module.exports = { MongoPlaceRepository };
