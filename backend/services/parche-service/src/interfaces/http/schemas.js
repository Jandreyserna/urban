'use strict';

const z = require('zod');
const { PLACE_CATEGORIES, EVENT_CATEGORIES, CONTENT_TYPES } = require('../../domain/catalogs');

z.config(z.locales.es());

/** URL absoluta (http/https) o relativa al gateway (/api/media/...). */
const url = z
  .string()
  .trim()
  .max(500)
  .regex(/^(https?:\/\/|\/)/, 'Debe ser una URL válida')
  .nullable()
  .optional();

const location = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

const pageQuery = { page: z.string().optional(), limit: z.string().optional() };

const placeBase = {
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().max(5000).default(''),
  category: z.enum(PLACE_CATEGORIES),
  address: z.string().trim().max(200).optional(),
  municipality: z.string().trim().max(80).optional(),
  location,
  coverUrl: url,
};

module.exports = {
  createPlaceSchema: z.object(placeBase),
  updatePlaceSchema: z.object(placeBase).partial(),
  listPlacesQuerySchema: z.object({
    category: z.enum(PLACE_CATEGORIES).optional(),
    q: z.string().trim().max(100).optional(),
    ...pageQuery,
  }),

  createEventSchema: z.object({
    title: z.string().trim().min(5).max(150),
    description: z.string().trim().max(5000).default(''),
    category: z.enum(EVENT_CATEGORIES),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date().optional(),
    address: z.string().trim().max(200).optional(),
    location,
    coverUrl: url,
  }),
  listEventsQuerySchema: z.object({
    when: z.enum(['upcoming', 'past', 'all']).default('upcoming'),
    category: z.enum(EVENT_CATEGORIES).optional(),
    ...pageQuery,
  }),

  createWallPostSchema: z.object({
    photoUrl: url,
    thumbUrl: url,
    comment: z.string().trim().max(1000).optional(),
    rating: z.coerce.number().int().min(1).max(5),
  }),
  wallQuerySchema: z.object(pageQuery),

  updateProfileSchema: z.object({
    displayName: z.string().trim().min(2).max(80).optional(),
    bio: z.string().trim().max(500).optional(),
    avatarUrl: url,
    coverUrl: url,
    city: z.string().trim().max(80).optional(),
  }),

  createContentSchema: z.object({
    title: z.string().trim().min(3).max(150),
    body: z.string().trim().max(10000).optional(),
    type: z.enum(CONTENT_TYPES),
    mediaUrl: url,
    thumbUrl: url,
    videoUrl: url,
    tags: z.array(z.string().max(30)).max(10).optional(),
  }),
  listContentQuerySchema: z.object({
    type: z.enum(CONTENT_TYPES).optional(),
    ...pageQuery,
  }),
};
