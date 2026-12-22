'use strict';

/** Roles de la plataforma. Un usuario puede tener varios (p. ej. editor de ambos medios). */
const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  EDITOR_URBANO: 'EDITOR_URBANO',
  EDITOR_PARCHE: 'EDITOR_PARCHE',
  USER: 'USER',
});

const ROLE_DESCRIPTIONS = Object.freeze({
  SUPER_ADMIN: 'Super administrador: gestiona usuarios, roles y todo el contenido',
  EDITOR_URBANO: 'Editor de El Urbano: crea y publica noticias',
  EDITOR_PARCHE: 'Editor de Parche Pereirano: publica entretenimiento y sitios turísticos',
  USER: 'Usuario de la comunidad: perfil, eventos e instantáneas en los muros',
});

const ALL_ROLES = Object.freeze(Object.values(ROLES));

module.exports = { ROLES, ROLE_DESCRIPTIONS, ALL_ROLES };
