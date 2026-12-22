'use strict';

const sharp = require('sharp');

/** Adaptador ImageProcessor con sharp (libvips): rota según EXIF, redimensiona y convierte a WebP. */
class SharpImageProcessor {
  async toWebp(input, output, { width, animated = false, quality = 80 }) {
    const info = await sharp(input, { animated })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality })
      .toFile(output);
    return { width: info.width, height: info.height, size: info.size };
  }
}

module.exports = { SharpImageProcessor };
