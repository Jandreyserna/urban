'use strict';

const z = require('zod');
const { ALL_ROLES } = require('@urbano/shared');

z.config(z.locales.es());

const email = z.string().trim().toLowerCase().pipe(z.email('El correo no es válido').max(180));
const password = z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').max(72);
const name = z.string().trim().min(2).max(120);
const roles = z.array(z.enum(ALL_ROLES)).min(1, 'Debes asignar al menos un rol');

const registerSchema = z.object({ name, email, password });
const loginSchema = z.object({ email, password: z.string().min(1, 'La contraseña es obligatoria') });
const createUserSchema = z.object({ name, email, password, roles });
const updateRolesSchema = z.object({ roles });
const updateStatusSchema = z.object({ status: z.enum(['ACTIVE', 'INACTIVE']) });
const listUsersQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  role: z.enum(ALL_ROLES).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  createUserSchema,
  updateRolesSchema,
  updateStatusSchema,
  listUsersQuerySchema,
};
