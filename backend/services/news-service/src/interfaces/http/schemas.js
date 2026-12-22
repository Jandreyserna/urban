'use strict';

const z = require('zod');

z.config(z.locales.es());

/** URL absoluta (http/https) o relativa al gateway (/api/media/...). */
const imageUrl = z
  .string()
  .trim()
  .max(500)
  .regex(/^(https?:\/\/|\/)/, 'Debe ser una URL válida')
  .nullable()
  .optional();

const isoDate = z.iso.date('Formato de fecha inválido, usa AAAA-MM-DD');

const newsBase = {
  title: z.string().trim().min(5).max(200),
  summary: z.string().trim().min(10).max(400),
  body: z.string().trim().min(20).max(100_000),
  coverImageUrl: imageUrl,
  categoryId: z.coerce.number().int().positive(),
  featured: z.boolean().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
};

const createNewsSchema = z.object(newsBase);
const updateNewsSchema = z.object(newsBase).partial();
const changeStatusSchema = z.object({ status: z.enum(['DRAFT', 'PUBLISHED']) });

const listNewsQuerySchema = z.object({
  date: isoDate.optional(),
  from: isoDate.optional(),
  to: isoDate.optional(),
  category: z.string().trim().max(80).optional(),
  q: z.string().trim().max(100).optional(),
  featured: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

const editorListQuerySchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

const createCategorySchema = z.object({
  name: z.string().trim().min(3).max(60),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  emoji: z.string().max(16).optional(),
});

module.exports = {
  createNewsSchema,
  updateNewsSchema,
  changeStatusSchema,
  listNewsQuerySchema,
  editorListQuerySchema,
  createCategorySchema,
};
