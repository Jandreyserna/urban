'use strict';

const path = require('node:path');
const fs = require('node:fs/promises');

/**
 * Adaptador de almacenamiento en disco local (volumen Docker compartido entre API y Worker).
 * Reemplazable por S3/MinIO implementando la misma interfaz, sin tocar los casos de uso.
 */
class LocalFileStorage {
  constructor({ config }) {
    this.root = config.storage.root;
    this.rawDir = path.join(this.root, 'raw');
    this.processedDir = path.join(this.root, 'processed');
    this.publicBaseUrl = config.storage.publicBaseUrl.replace(/\/$/, '');
  }

  async ensureDirectories() {
    await fs.mkdir(this.rawDir, { recursive: true });
    await fs.mkdir(this.processedDir, { recursive: true });
  }

  async prepareOutput(id, variant) {
    const dir = path.join(this.processedDir, id);
    await fs.mkdir(dir, { recursive: true });
    return path.join(dir, `${variant}.webp`);
  }

  publicUrl(id, variant) {
    return `${this.publicBaseUrl}/files/${id}/${variant}.webp`;
  }

  async removeRaw(filePath) {
    if (!filePath) return;
    await fs.rm(filePath, { force: true });
  }
}

module.exports = { LocalFileStorage };
