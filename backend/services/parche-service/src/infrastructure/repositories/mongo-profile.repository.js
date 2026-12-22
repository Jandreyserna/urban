'use strict';

const { ProfileModel } = require('../database/models');
const { Profile } = require('../../domain/profile');
const { toProfileView } = require('./mappers');

class MongoProfileRepository {
  async findByUserId(userId) {
    const doc = await ProfileModel.findOne({ userId }).lean();
    return doc ? new Profile(toProfileView(doc)) : null;
  }

  /** Inserta o actualiza el perfil (upsert por userId). */
  async save(profile) {
    const doc = await ProfileModel.findOneAndUpdate(
      { userId: profile.userId },
      { $set: profile.toPersistence() },
      { upsert: true, returnDocument: 'after' },
    ).lean();
    return toProfileView(doc);
  }
}

module.exports = { MongoProfileRepository };
