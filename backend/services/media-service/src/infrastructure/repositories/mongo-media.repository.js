'use strict';

const mongoose = require('mongoose');
const { MediaAsset, MEDIA_STATUS } = require('../../domain/media-asset');

const variantSchema = new mongoose.Schema(
  { url: String, width: Number, height: Number, size: Number },
  { _id: false },
);

const mediaSchema = new mongoose.Schema(
  {
    _id: { type: String }, // UUID generado al recibir el archivo
    ownerId: { type: String, required: true, index: true },
    originalName: String,
    mimeType: String,
    size: Number,
    rawPath: String,
    purpose: String,
    status: { type: String, enum: Object.values(MEDIA_STATUS), required: true, index: true },
    attempts: { type: Number, default: 0 },
    variants: { large: variantSchema, thumb: variantSchema },
    error: String,
    processedAt: Date,
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }, versionKey: false },
);

const MediaModel = mongoose.model('MediaAsset', mediaSchema, 'media_assets');

class MongoMediaRepository {
  async findById(id) {
    const doc = await MediaModel.findById(id).lean();
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return new MediaAsset({ id: _id, ...rest });
  }

  async save(asset) {
    // eslint-disable-next-line no-unused-vars
    const { id, createdAt, updatedAt, ...fields } = asset;
    await MediaModel.updateOne(
      { _id: id },
      { $set: fields, $setOnInsert: { createdAt } },
      { upsert: true },
    );
  }
}

module.exports = { MongoMediaRepository };
