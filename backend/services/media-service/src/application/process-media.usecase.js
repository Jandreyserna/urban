'use strict';

/**
 * Lado CONSUMIDOR del patrón Worker: lo ejecuta el proceso worker.js, nunca la API.
 *
 * - Idempotente: si el asset ya está READY no hace nada (un trabajo puede entregarse dos veces).
 * - Genera dos variantes WebP: "large" (para ver) y "thumb" (para listados).
 * - Si falla, deja el estado coherente y relanza el error para que BullMQ reintente con backoff.
 *   En el último intento marca el asset como FAILED (equivale a una "dead letter").
 */
class ProcessMediaUseCase {
  constructor({ mediaRepository, imageProcessor, fileStorage, config, logger }) {
    this.mediaRepository = mediaRepository;
    this.imageProcessor = imageProcessor;
    this.fileStorage = fileStorage;
    this.images = config.images;
    this.logger = logger;
  }

  async execute({ mediaId, attempt, maxAttempts }) {
    const asset = await this.mediaRepository.findById(mediaId);
    if (!asset) {
      this.logger.warn('El asset del trabajo ya no existe, se descarta', { mediaId });
      return null;
    }
    if (asset.isReady()) return asset.toView();

    asset.startProcessing();
    await this.mediaRepository.save(asset);

    try {
      const animated = asset.mimeType === 'image/gif';
      const variants = {};
      for (const [variant, width] of [
        ['large', this.images.largeWidth],
        ['thumb', this.images.thumbWidth],
      ]) {
        const output = await this.fileStorage.prepareOutput(asset.id, variant);
        const info = await this.imageProcessor.toWebp(asset.rawPath, output, {
          width,
          animated,
          quality: this.images.quality,
        });
        variants[variant] = { url: this.fileStorage.publicUrl(asset.id, variant), ...info };
      }

      asset.markReady(variants);
      await this.mediaRepository.save(asset);
      await this.fileStorage.removeRaw(asset.rawPath);
      return asset.toView();
    } catch (err) {
      const final = attempt >= maxAttempts;
      asset.markFailed(err.message, { final });
      await this.mediaRepository.save(asset);
      if (final) await this.fileStorage.removeRaw(asset.rawPath);
      throw err;
    }
  }
}

module.exports = { ProcessMediaUseCase };
