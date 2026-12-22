import multer from 'multer';
import path from 'node:path';
import env from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const DOC_MIMES = new Set(['application/pdf']);
const DOC_EXTS = new Set(['.pdf']);

const storage = multer.memoryStorage();

/**
 * Inspects file magic bytes to verify actual file content matches allowed types.
 */
export function detectFileKindFromBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { kind: 'image', mimeType: 'image/jpeg', ext: '.jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { kind: 'image', mimeType: 'image/png', ext: '.png' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { kind: 'image', mimeType: 'image/webp', ext: '.webp' };
  }

  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { kind: 'document', mimeType: 'application/pdf', ext: '.pdf' };
  }

  return null;
}

function createMulterUpload({ allowDocuments = false, maxBytes }) {
  return multer({
    storage,
    limits: { fileSize: maxBytes, files: 10 },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const isAllowedImage = IMAGE_MIMES.has(file.mimetype) && IMAGE_EXTS.has(ext);
      const isAllowedDoc =
        allowDocuments && DOC_MIMES.has(file.mimetype) && DOC_EXTS.has(ext);

      if (!isAllowedImage && !isAllowedDoc) {
        return cb(
          new ApiError(
            400,
            allowDocuments
              ? 'Unsupported file type. Allowed: JPG, PNG, WebP, PDF'
              : 'Unsupported image type. Allowed: JPG, PNG, WebP'
          )
        );
      }

      return cb(null, true);
    },
  });
}

export const uploadImage = createMulterUpload({
  allowDocuments: false,
  maxBytes: env.MAX_IMAGE_SIZE_MB * 1024 * 1024,
});

export const uploadMediaFile = createMulterUpload({
  allowDocuments: true,
  maxBytes: env.MAX_DOCUMENT_SIZE_MB * 1024 * 1024,
});

/**
 * Verifies uploaded file buffer magic bytes match declared upload policy.
 */
export function validateUploadedFileBuffer(file, { allowDocuments = false } = {}) {
  if (!file || !file.buffer) {
    throw new ApiError(400, 'No file uploaded');
  }

  const detected = detectFileKindFromBuffer(file.buffer);
  if (!detected) {
    throw new ApiError(400, 'File content failed security signature validation');
  }

  if (detected.kind === 'document' && !allowDocuments) {
    throw new ApiError(400, 'Document uploads are not permitted on this endpoint');
  }

  return detected;
}
