'use strict';

const path = require('node:path');
const { randomUUID } = require('node:crypto');
const express = require('express');
const multer = require('multer');
const { ValidationError } = require('@urbano/shared');
const { ALLOWED_MIME_TYPES } = require('../../domain/media-asset');

const EXTENSIONS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const PURPOSES = ['general', 'news-cover', 'wall-photo', 'avatar', 'profile-cover', 'place-cover', 'event-cover', 'content'];

function createMediaRouter({ mediaService, fileStorage, auth, config }) {
  const router = express.Router();

  const upload = multer({
    storage: multer.diskStorage({
      destination: fileStorage.rawDir,
      filename: (req, file, cb) => {
        req.mediaId = randomUUID();
        cb(null, `${req.mediaId}${EXTENSIONS[file.mimetype] ?? path.extname(file.originalname)}`);
      },
    }),
    limits: { fileSize: config.storage.maxFileSizeMb * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED_MIME_TYPES.includes(file.mimetype)) return cb(null, true);
      return cb(new ValidationError('Formato no soportado. Usa imágenes JPG, PNG, WEBP o GIF'));
    },
  });

  // Archivos ya procesados (servidos como estáticos e inmutables)
  router.use(
    '/files',
    express.static(fileStorage.processedDir, { immutable: true, maxAge: '30d', fallthrough: true }),
  );

  /** Recibe el archivo y responde 202: el procesamiento ocurre en el worker. */
  router.post('/upload', auth.authenticate(), upload.single('file'), async (req, res) => {
    if (!req.file) throw new ValidationError('Debes adjuntar una imagen en el campo "file"');
    const purpose = PURPOSES.includes(req.body?.purpose) ? req.body.purpose : 'general';
    const asset = await mediaService.registerUpload(req.user, { id: req.mediaId, file: req.file, purpose });
    res.status(202).location(`${config.storage.publicBaseUrl}/${asset.id}`).json(asset);
  });

  /** Consulta de estado (el frontend hace polling hasta READY o FAILED). */
  router.get('/:id', async (req, res) => {
    res.json(await mediaService.get(req.params.id));
  });

  return router;
}

module.exports = { createMediaRouter };
