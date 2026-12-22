'use strict';

const { ROLE_DESCRIPTIONS } = require('@urbano/shared');

const roleRows = Object.entries(ROLE_DESCRIPTIONS)
  .map(([code, description]) => `('${code}', '${description.replace(/'/g, "''")}')`)
  .join(',\n  ');

/** Migraciones del esquema identity_db (se aplican en orden y una sola vez). */
module.exports = [
  {
    name: '001_create_users_and_roles',
    statements: [
      `CREATE TABLE IF NOT EXISTS users (
         id            CHAR(36)     NOT NULL PRIMARY KEY,
         name          VARCHAR(120) NOT NULL,
         email         VARCHAR(180) NOT NULL,
         password_hash VARCHAR(255) NOT NULL,
         status        ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
         created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
         updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
         UNIQUE KEY uq_users_email (email)
       ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS roles (
         code        VARCHAR(40)  NOT NULL PRIMARY KEY,
         description VARCHAR(200) NOT NULL
       ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS user_roles (
         user_id     CHAR(36)    NOT NULL,
         role_code   VARCHAR(40) NOT NULL,
         assigned_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
         PRIMARY KEY (user_id, role_code),
         CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
         CONSTRAINT fk_user_roles_role FOREIGN KEY (role_code) REFERENCES roles (code)
       ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `INSERT IGNORE INTO roles (code, description) VALUES
  ${roleRows}`,
    ],
  },
];
