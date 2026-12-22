'use strict';

/**
 * Migrador SQL minimalista para servicios que usan MariaDB.
 * Cada migración tiene un nombre único y una lista de sentencias; se registra en
 * `schema_migrations` para no aplicarse dos veces. No importa el driver: recibe el pool.
 *
 * @param {{ pool: any, migrations: Array<{ name: string, statements: string[] }>, logger: any }} deps
 */
async function runSqlMigrations({ pool, migrations, logger }) {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       name VARCHAR(150) PRIMARY KEY,
       applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
     ) ENGINE=InnoDB`,
  );

  const [rows] = await pool.query('SELECT name FROM schema_migrations');
  const applied = new Set(rows.map((row) => row.name));

  for (const migration of migrations) {
    if (applied.has(migration.name)) continue;
    for (const statement of migration.statements) {
      await pool.query(statement);
    }
    await pool.query('INSERT INTO schema_migrations (name) VALUES (?)', [migration.name]);
    logger.info(`Migración aplicada: ${migration.name}`);
  }
}

module.exports = { runSqlMigrations };
