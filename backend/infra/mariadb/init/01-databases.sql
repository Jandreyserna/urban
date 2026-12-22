-- Se ejecuta UNA sola vez, cuando el volumen de MariaDB está vacío.
-- Patrón "database per service": cada microservicio relacional tiene su propio esquema.
-- Si cambias MARIADB_USER en el .env, actualiza también el usuario de los GRANT.

CREATE DATABASE IF NOT EXISTS identity_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS news_db     CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT ALL PRIVILEGES ON identity_db.* TO 'urbano'@'%';
GRANT ALL PRIVILEGES ON news_db.*     TO 'urbano'@'%';
FLUSH PRIVILEGES;
