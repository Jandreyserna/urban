'use strict';

const mongoose = require('mongoose');
const { PLACE_CATEGORIES, EVENT_CATEGORIES, CONTENT_TYPES, WALL_TARGETS } = require('../../domain/catalogs');

const { Schema } = mongoose;

/** Esquemas de persistencia (MongoDB). Son detalle de infraestructura: el dominio no los conoce. */

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
  { _id: false },
);

const statsSchema = new Schema(
  {
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    postsCount: { type: Number, default: 0 },
  },
  { _id: false },
);

const personRefSchema = new Schema(
  { id: { type: String, required: true }, name: { type: String, required: true }, avatarUrl: String },
  { _id: false },
);

const placeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, index: true },
    description: { type: String, default: '' },
    category: { type: String, enum: PLACE_CATEGORIES, required: true },
    address: String,
    municipality: { type: String, default: 'Pereira' },
    location: { type: pointSchema, required: true },
    coverUrl: String,
    stats: { type: statsSchema, default: () => ({}) },
    createdBy: personRefSchema,
  },
  { timestamps: true },
);
placeSchema.index({ location: '2dsphere' });

const eventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, enum: EVENT_CATEGORIES, required: true },
    startsAt: { type: Date, required: true, index: true },
    endsAt: { type: Date, required: true },
    address: String,
    location: { type: pointSchema, required: true },
    coverUrl: String,
    organizer: { type: personRefSchema, required: true },
    official: { type: Boolean, default: false },
    stats: { type: statsSchema, default: () => ({}) },
  },
  { timestamps: true },
);
eventSchema.index({ location: '2dsphere' });
eventSchema.index({ 'organizer.id': 1, startsAt: -1 });

const wallPostSchema = new Schema(
  {
    target: {
      type: { type: String, enum: Object.values(WALL_TARGETS), required: true },
      id: { type: Schema.Types.ObjectId, required: true },
      name: { type: String, required: true },
    },
    author: { type: personRefSchema, required: true },
    photoUrl: String,
    thumbUrl: String,
    comment: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, required: true },
  },
  { timestamps: true },
);
wallPostSchema.index({ 'target.type': 1, 'target.id': 1, createdAt: -1 });
wallPostSchema.index({ 'author.id': 1, createdAt: -1 });

const profileSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    bio: { type: String, default: '' },
    avatarUrl: String,
    coverUrl: String,
    city: { type: String, default: 'Pereira' },
  },
  { timestamps: true },
);

const contentSchema = new Schema(
  {
    title: { type: String, required: true },
    body: { type: String, default: '' },
    type: { type: String, enum: CONTENT_TYPES, required: true, index: true },
    mediaUrl: String,
    thumbUrl: String,
    videoUrl: String,
    tags: { type: [String], default: [] },
    author: { type: personRefSchema, required: true },
  },
  { timestamps: true },
);

module.exports = {
  PlaceModel: mongoose.model('Place', placeSchema),
  EventModel: mongoose.model('Event', eventSchema),
  WallPostModel: mongoose.model('WallPost', wallPostSchema),
  ProfileModel: mongoose.model('Profile', profileSchema),
  ContentModel: mongoose.model('Content', contentSchema),
};
