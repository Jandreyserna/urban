'use strict';

const { DomainError, ValidationError } = require('@urbano/shared');

const MEDIA_STATUS = Object.freeze({
  PENDING: 'PENDING', // recibido, en cola
  PROCESSING: 'PROCESSING', // un worker lo está procesando
  READY: 'READY', // variantes generadas, listo para usarse
  FAILED: 'FAILED', // se agotaron los reintentos
});

const ALLOWED_MIME_TYPES = Object.freeze(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

/**
 * Aggregate Root: archivo subido a la plataforma y su ciclo de procesamiento.
 * Máquina de estados: PENDING → PROCESSING → READY
 *                                   ↘ PENDING (reintento) → … → FAILED
 */
class MediaAsset {
  constructor(props) {
    Object.assign(this, props);
  }

  static register({ id, ownerId, originalName, mimeType, size, rawPath, purpose }) {
    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
      throw new ValidationError('Formato no soportado. Usa imágenes JPG, PNG, WEBP o GIF');
    }
    return new MediaAsset({
      id,
      ownerId,
      originalName,
      mimeType,
      size,
      rawPath,
      purpose: purpose ?? 'general',
      status: MEDIA_STATUS.PENDING,
      attempts: 0,
      variants: null,
      error: null,
      createdAt: new Date(),
      processedAt: null,
    });
  }

  isReady() {
    return this.status === MEDIA_STATUS.READY;
  }

  startProcessing() {
    if (this.isReady()) throw new DomainError('El archivo ya fue procesado');
    this.status = MEDIA_STATUS.PROCESSING;
    this.attempts += 1;
  }

  markReady(variants) {
    this.status = MEDIA_STATUS.READY;
    this.variants = variants;
    this.error = null;
    this.processedAt = new Date();
  }

  /** final=false → volverá a la cola (PENDING); final=true → FAILED definitivo. */
  markFailed(message, { final }) {
    this.status = final ? MEDIA_STATUS.FAILED : MEDIA_STATUS.PENDING;
    this.error = message;
  }

  toView() {
    return {
      id: this.id,
      status: this.status,
      purpose: this.purpose,
      originalName: this.originalName,
      mimeType: this.mimeType,
      size: this.size,
      attempts: this.attempts,
      url: this.variants?.large?.url ?? null,
      thumbUrl: this.variants?.thumb?.url ?? null,
      width: this.variants?.large?.width ?? null,
      height: this.variants?.large?.height ?? null,
      error: this.status === MEDIA_STATUS.FAILED ? this.error : null,
      createdAt: this.createdAt,
      processedAt: this.processedAt,
    };
  }
}

module.exports = { MediaAsset, MEDIA_STATUS, ALLOWED_MIME_TYPES };
