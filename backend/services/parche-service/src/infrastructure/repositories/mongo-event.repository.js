'use strict';

const { isValidObjectId } = require('mongoose');
const { EventModel } = require('../database/models');
const { toEventView } = require('./mappers');

class MongoEventRepository {
  async create(event) {
    const doc = await EventModel.create(event.toPersistence());
    return toEventView(doc.toObject());
  }

  async findById(id) {
    if (!isValidObjectId(id)) return null;
    return toEventView(await EventModel.findById(id).lean());
  }

  async delete(id) {
    await EventModel.deleteOne({ _id: id });
  }

  async updateStats(id, stats) {
    await EventModel.updateOne({ _id: id }, { $set: { stats } });
  }

  /** when: upcoming (por venir y en curso) | past | all */
  async list({ when = 'upcoming', category, organizerId, limit, offset }) {
    const now = new Date();
    const filter = {};
    if (when === 'upcoming') filter.endsAt = { $gte: now };
    if (when === 'past') filter.endsAt = { $lt: now };
    if (category) filter.category = category;
    if (organizerId) filter['organizer.id'] = organizerId;
    const sort = when === 'upcoming' ? { startsAt: 1 } : { startsAt: -1 };

    const [items, total] = await Promise.all([
      EventModel.find(filter).sort(sort).skip(offset).limit(limit).lean(),
      EventModel.countDocuments(filter),
    ]);
    return { items: items.map(toEventView), total };
  }

  async listUpcomingForMap() {
    const items = await EventModel.find(
      { endsAt: { $gte: new Date() } },
      { title: 1, category: 1, location: 1, startsAt: 1, coverUrl: 1, official: 1 },
    )
      .sort({ startsAt: 1 })
      .limit(100)
      .lean();
    return items.map(toEventView);
  }

  countByOrganizer(userId) {
    return EventModel.countDocuments({ 'organizer.id': userId });
  }

  count() {
    return EventModel.estimatedDocumentCount();
  }
}

module.exports = { MongoEventRepository };
