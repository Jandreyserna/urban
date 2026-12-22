'use strict';

const { User } = require('../../domain/user');

const SELECT_USER = `
  SELECT u.id, u.name, u.email, u.password_hash, u.status, u.created_at, u.updated_at,
         (SELECT GROUP_CONCAT(ur.role_code ORDER BY ur.role_code) FROM user_roles ur WHERE ur.user_id = u.id) AS roles
  FROM users u`;

function toDomain(row) {
  return new User({
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    roles: row.roles ? row.roles.split(',') : [],
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

/**
 * Patrón Repository: implementación del puerto UserRepository sobre MariaDB.
 * Traduce entre filas SQL y el agregado User; nada fuera de aquí conoce las tablas.
 */
class MariaDbUserRepository {
  constructor({ db }) {
    this.db = db;
  }

  async findById(id) {
    const [rows] = await this.db.query(`${SELECT_USER} WHERE u.id = ?`, [id]);
    return rows[0] ? toDomain(rows[0]) : null;
  }

  async findByEmail(email) {
    const [rows] = await this.db.query(`${SELECT_USER} WHERE u.email = ?`, [String(email).trim().toLowerCase()]);
    return rows[0] ? toDomain(rows[0]) : null;
  }

  async existsWithRole(role) {
    const [rows] = await this.db.query('SELECT 1 FROM user_roles WHERE role_code = ? LIMIT 1', [role]);
    return rows.length > 0;
  }

  async search({ q, role, status, limit, offset }) {
    const where = [];
    const params = [];
    if (q) {
      where.push('(u.name LIKE ? OR u.email LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (role) {
      where.push('EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = u.id AND r.role_code = ?)');
      params.push(role);
    }
    if (status) {
      where.push('u.status = ?');
      params.push(status);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [rows] = await this.db.query(`${SELECT_USER} ${whereSql} ORDER BY u.created_at DESC LIMIT ? OFFSET ?`, [
      ...params,
      limit,
      offset,
    ]);
    const [[{ total }]] = await this.db.query(`SELECT COUNT(*) AS total FROM users u ${whereSql}`, params);
    return { items: rows.map(toDomain), total: Number(total) };
  }

  /** Guarda el agregado completo (usuario + roles) en una sola transacción. */
  async save(user) {
    const conn = await this.db.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.query('SELECT id FROM users WHERE id = ? FOR UPDATE', [user.id]);
      if (existing.length === 0) {
        await conn.query(
          'INSERT INTO users (id, name, email, password_hash, status, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [user.id, user.name, user.email, user.passwordHash, user.status, user.createdAt],
        );
      } else {
        await conn.query('UPDATE users SET name = ?, email = ?, password_hash = ?, status = ? WHERE id = ?', [
          user.name,
          user.email,
          user.passwordHash,
          user.status,
          user.id,
        ]);
      }
      await conn.query('DELETE FROM user_roles WHERE user_id = ?', [user.id]);
      if (user.roles.length > 0) {
        await conn.query('INSERT INTO user_roles (user_id, role_code) VALUES ?', [user.roles.map((r) => [user.id, r])]);
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}

module.exports = { MariaDbUserRepository };
