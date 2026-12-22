'use strict';

const { NotFoundError, ServiceUnavailableError } = require('@urbano/shared');
const { MediaAsset } = require('../domain/media-asset');
const { JOBS } = require('../domain/ports');

/**
 * Lado PRODUCTOR del patrón Worker.
 * La petición HTTP solo guarda el archivo crudo, registra el asset y encola el trabajo:
 * responde 202 Accepted de inmediato sin bloquear al usuario mientras se procesa la imagen.
 */
class MediaService {
  constructor({ mediaRepository, jobQueue, fileStorage, logger }) {
    this.mediaRepository = mediaRepository;
    this.jobQueue = jobQueue;
    this.fileStorage = fileStorage;
    this.logger = logger;
  }

  async registerUpload(user, { id, file, purpose }) {
    const asset = MediaAsset.register({
      id,
      ownerId: user.id,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      rawPath: file.path,
      purpose,
    });
    await this.mediaRepository.save(asset);

    try {
      await this.jobQueue.enqueue(JOBS.PROCESS_IMAGE, { mediaId: asset.id }, { jobId: asset.id });
    } catch (err) {
      asset.markFailed('No se pudo encolar el procesamiento', { final: true });
      await this.mediaRepository.save(asset);
      await this.fileStorage.removeRaw(asset.rawPath);
      throw new ServiceUnavailableError('La cola de procesamiento no está disponible, intenta más tarde', err);
    }

    this.logger.info('Archivo recibido y encolado', { mediaId: asset.id, size: asset.size, purpose: asset.purpose });
    return asset.toView();
  }

  async get(id) {
    const asset = await this.mediaRepository.findById(id);
    if (!asset) throw new NotFoundError('Archivo', id);
    return asset.toView();
  }
}

module.exports = { MediaService };
