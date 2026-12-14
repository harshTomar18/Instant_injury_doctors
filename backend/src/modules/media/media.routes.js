import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { env } from '../../config/env.js';
import { authenticateAdmin } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';
import { AppError, asyncHandler, sendSuccess } from '../../utils/apiResponse.js';
import { detectImageSignature } from '../../utils/fileSignature.js';
import { Media } from './media.model.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_FILE_SIZE },
});

export const adminMediaRoutes = Router();
adminMediaRoutes.use(authenticateAdmin);

adminMediaRoutes.get(
  '/media',
  requirePermission('media:read'),
  asyncHandler(async (_req, res) => {
    const items = await Media.find().sort({ createdAt: -1 }).lean();
    return sendSuccess(res, { data: items });
  })
);

adminMediaRoutes.post(
  '/upload',
  requirePermission('media:write'),
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file?.buffer) throw new AppError('Image file is required', 400);

    const detected = detectImageSignature(req.file.buffer);
    if (!detected) {
      throw new AppError('Unsupported or invalid image file signature. Only JPG, PNG, GIF, and WEBP are allowed.', 400);
    }

    await fs.mkdir(env.uploadPath, { recursive: true });
    const safeFilename = `${crypto.randomUUID()}${detected.ext}`;
    const dest = path.resolve(env.uploadPath, safeFilename);
    if (!dest.startsWith(env.uploadPath)) {
      throw new AppError('Invalid upload path', 400);
    }

    await fs.writeFile(dest, req.file.buffer);

    const doc = await Media.create({
      filename: safeFilename,
      originalName: path.basename(req.file.originalname).slice(0, 120),
      mimeType: detected.mime,
      size: req.file.size,
      url: `/uploads/${safeFilename}`,
      alt: String(req.body?.alt || '').trim().slice(0, 200),
      uploadedBy: req.user._id,
    });

    return sendSuccess(res, { status: 201, message: 'Image uploaded', data: doc });
  })
);

adminMediaRoutes.delete(
  '/media/:id',
  requirePermission('media:write'),
  asyncHandler(async (req, res) => {
    const doc = await Media.findById(req.params.id);
    if (!doc) throw new AppError('Media record not found', 404);

    const filePath = path.resolve(env.uploadPath, path.basename(doc.filename));
    if (filePath.startsWith(env.uploadPath)) {
      await fs.unlink(filePath).catch(() => {});
    }

    await doc.deleteOne();
    return sendSuccess(res, { message: 'Media deleted' });
  })
);
