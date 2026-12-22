'use strict';

/** Migraciones del esquema news_db. */
module.exports = [
  {
    name: '001_create_categories_and_news',
    statements: [
      `CREATE TABLE IF NOT EXISTS categories (
         id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
         name       VARCHAR(60)  NOT NULL,
         slug       VARCHAR(80)  NOT NULL,
         color      CHAR(7)      NOT NULL DEFAULT '#5B4BA0',
         emoji      VARCHAR(16)  NULL,
         created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
         UNIQUE KEY uq_categories_slug (slug)
       ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
      `CREATE TABLE IF NOT EXISTS news (
         id              CHAR(36)      NOT NULL PRIMARY KEY,
         slug            VARCHAR(120)  NOT NULL,
         title           VARCHAR(200)  NOT NULL,
         summary         VARCHAR(400)  NOT NULL,
         body            MEDIUMTEXT    NOT NULL,
         cover_image_url VARCHAR(500)  NULL,
         category_id     INT UNSIGNED  NOT NULL,
         author_id       CHAR(36)      NOT NULL,
         author_name     VARCHAR(120)  NOT NULL,
         status          ENUM('DRAFT','PUBLISHED') NOT NULL DEFAULT 'DRAFT',
         featured        TINYINT(1)    NOT NULL DEFAULT 0,
         views           INT UNSIGNED  NOT NULL DEFAULT 0,
         published_at    DATETIME      NULL,
         created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
         updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
         UNIQUE KEY uq_news_slug (slug),
         KEY idx_news_status_published (status, published_at),
         KEY idx_news_author (author_id),
         CONSTRAINT fk_news_category FOREIGN KEY (category_id) REFERENCES categories (id)
       ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ],
  },
];
