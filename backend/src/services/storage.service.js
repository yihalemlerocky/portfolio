import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import env from '../config/env.js';
import Media from '../models/Media.js';
import Profile from '../models/Profile.js';
import Project from '../models/Project.js';
import Technology from '../models/Technology.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Certificate from '../models/Certificate.js';
import Achievement from '../models/Achievement.js';
import Resume from '../models/Resume.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import { ApiError } from '../utils/ApiError.js';
import { validateUploadedFileBuffer } from '../middleware/upload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../uploads');

if (env.STORAGE_DRIVER === 'cloudinary') {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

function uploadBufferToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) return reject(err);
      return resolve(result);
    });
    stream.end(buffer);
  });
}

/**
 * Validates and persists an uploaded file to Local Disk or Cloudinary and saves a Media record.
 */
export async function storeUploadedFile(
  file,
  { allowDocuments = false, alt = '', adminId = null } = {}
) {
  const detected = validateUploadedFileBuffer(file, { allowDocuments });
  const uniqueId = `${Date.now()}-${crypto.randomUUID()}`;
  const safeFilename = `${uniqueId}${detected.ext}`;

  let url = '';
  let publicId = safeFilename;
  let width = null;
  let height = null;

  if (env.STORAGE_DRIVER === 'cloudinary') {
    const resourceType = detected.kind === 'document' ? 'raw' : 'image';
    const result = await uploadBufferToCloudinary(file.buffer, {
      folder: 'developer-portfolio',
      public_id: uniqueId,
      resource_type: resourceType,
    });
    url = result.secure_url;
    publicId = result.public_id;
    width = result.width || null;
    height = result.height || null;
  } else {
    await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
    const destination = path.join(LOCAL_UPLOADS_DIR, safeFilename);
    await fs.writeFile(destination, file.buffer);
    url = `/uploads/${safeFilename}`;
  }

  const media = await Media.create({
    originalName: path.basename(file.originalname || safeFilename),
    filename: safeFilename,
    publicId,
    url,
    mimeType: detected.mimeType,
    bytes: file.size,
    width,
    height,
    kind: detected.kind,
    storageDriver: env.STORAGE_DRIVER,
    alt: alt || path.basename(file.originalname || safeFilename),
    uploadedBy: adminId,
  });

  return media;
}

/**
 * Checks whether a Media ID is referenced anywhere in the portfolio database.
 */
export async function findMediaReferences(mediaId) {
  const checks = await Promise.all([
    Profile.exists({ $or: [{ 'profileImage.mediaId': mediaId }, { 'heroImage.mediaId': mediaId }] }),
    Project.exists({
      $or: [
        { 'thumbnail.mediaId': mediaId },
        { 'coverImage.mediaId': mediaId },
        { 'gallery.mediaId': mediaId },
      ],
    }),
    Technology.exists({ iconMediaId: mediaId }),
    Skill.exists({ iconMediaId: mediaId }),
    Experience.exists({ 'companyLogo.mediaId': mediaId }),
    Education.exists({ 'institutionLogo.mediaId': mediaId }),
    Certificate.exists({ 'file.mediaId': mediaId }),
    Achievement.exists({ 'supportingImage.mediaId': mediaId }),
    Resume.exists({ 'file.mediaId': mediaId }),
    WebsiteSettings.exists({
      $or: [
        { 'logo.mediaId': mediaId },
        { 'favicon.mediaId': mediaId },
        { 'socialSharingImage.mediaId': mediaId },
      ],
    }),
  ]);

  const labels = [
    'Profile',
    'Project',
    'Technology',
    'Skill',
    'Experience',
    'Education',
    'Certificate',
    'Achievement',
    'Resume',
    'WebsiteSettings',
  ];

  return labels.filter((_, idx) => Boolean(checks[idx]));
}

/**
 * Deletes a Media asset from storage and MongoDB if it is not referenced by active content.
 */
export async function deleteMediaSafely(mediaId) {
  const media = await Media.findById(mediaId);
  if (!media) {
    throw new ApiError(404, 'Media item not found');
  }

  const refs = await findMediaReferences(media._id);
  if (refs.length > 0) {
    throw new ApiError(
      409,
      `Cannot delete media while referenced by: ${refs.join(', ')}`
    );
  }

  if (media.storageDriver === 'cloudinary') {
    const resourceType = media.kind === 'document' ? 'raw' : 'image';
    await cloudinary.uploader.destroy(media.publicId, { resource_type: resourceType });
  } else {
    const filePath = path.join(LOCAL_UPLOADS_DIR, path.basename(media.filename));
    await fs.unlink(filePath).catch(() => {});
  }

  await media.deleteOne();
  return media;
}
