import Profile from '../models/Profile.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Certificate from '../models/Certificate.js';
import Achievement from '../models/Achievement.js';
import ContactMessage from '../models/ContactMessage.js';
import Media from '../models/Media.js';
import Resume from '../models/Resume.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import ActivityLog from '../models/ActivityLog.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, sanitizeText } from '../utils/sanitize.js';
import { deleteMediaSafely, storeUploadedFile } from '../services/storage.service.js';
import { logActivity } from '../services/activityLog.service.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    archivedProjects,
    featuredProjects,
    totalSkills,
    totalExperiences,
    totalEducation,
    totalCertificates,
    unreadMessages,
    totalMedia,
    recentProjects,
    recentMessages,
    recentActivity,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ publicationStatus: 'published' }),
    Project.countDocuments({ publicationStatus: 'draft' }),
    Project.countDocuments({ publicationStatus: 'archived' }),
    Project.countDocuments({ isFeatured: true }),
    Skill.countDocuments(),
    Experience.countDocuments(),
    Education.countDocuments(),
    Certificate.countDocuments(),
    ContactMessage.countDocuments({ status: 'unread' }),
    Media.countDocuments(),
    Project.find().select('title slug publicationStatus isFeatured updatedAt').sort({ updatedAt: -1 }).limit(5).lean(),
    ContactMessage.find().select('fullName email subject status createdAt').sort({ createdAt: -1 }).limit(5).lean(),
    ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  return sendSuccess(res, {
    message: 'Dashboard statistics retrieved',
    data: {
      stats: {
        totalProjects,
        publishedProjects,
        draftProjects,
        archivedProjects,
        featuredProjects,
        totalSkills,
        totalExperiences,
        totalEducation,
        totalCertificates,
        unreadMessages,
        totalMedia,
      },
      recentProjects,
      recentMessages,
      recentActivity,
    },
  });
});

export const getAdminProfile = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne({ key: 'primary' }).lean();
  return sendSuccess(res, { message: 'Profile retrieved', data: profile || null });
});

export const updateAdminProfile = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.fullBiography !== undefined) {
    payload.fullBiography = sanitizeText(payload.fullBiography);
  }

  const profile = await Profile.findOneAndUpdate(
    { key: 'primary' },
    { $set: { ...payload, key: 'primary' } },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  await logActivity({
    action: 'update',
    entityType: 'Profile',
    entityId: profile._id,
    summary: 'Updated portfolio profile and biography',
    adminId: req.admin?._id,
  });

  return sendSuccess(res, { message: 'Profile updated successfully', data: profile });
});

export const getAdminSettings = asyncHandler(async (_req, res) => {
  const settings = await WebsiteSettings.findOne({ key: 'primary' }).lean();
  return sendSuccess(res, { message: 'Settings retrieved', data: settings || null });
});

export const updateAdminSettings = asyncHandler(async (req, res) => {
  const settings = await WebsiteSettings.findOneAndUpdate(
    { key: 'primary' },
    { $set: { ...req.body, key: 'primary' } },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  await logActivity({
    action: 'update',
    entityType: 'WebsiteSettings',
    entityId: settings._id,
    summary: 'Updated website settings and navigation',
    adminId: req.admin?._id,
  });

  return sendSuccess(res, { message: 'Website settings updated successfully', data: settings });
});

export const listMessages = asyncHandler(async (req, res) => {
  const { status = '', search = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && ['unread', 'read', 'archived'].includes(status)) {
    filter.status = status;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { subject: regex }, { message: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [messages, total, unreadCount] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ status: 'unread' }),
  ]);

  return sendSuccess(res, {
    message: 'Messages retrieved',
    data: messages,
    meta: { page: pageNum, limit: limitNum, total, unreadCount, totalPages: Math.ceil(total / limitNum) || 1 },
  });
});

export const getMessageById = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  if (message.status === 'unread') {
    message.status = 'read';
    message.readAt = new Date();
    await message.save();
  }

  return sendSuccess(res, { message: 'Message retrieved', data: message });
});

export const updateMessageStatus = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  message.status = req.body.status;
  if (req.body.status === 'read' && !message.readAt) {
    message.readAt = new Date();
  }
  await message.save();

  return sendSuccess(res, { message: `Message marked as ${message.status}`, data: message });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) {
    throw new ApiError(404, 'Message not found');
  }
  return sendSuccess(res, { message: 'Message deleted successfully' });
});

export const listMedia = asyncHandler(async (req, res) => {
  const { kind = '', search = '' } = req.query;
  const filter = {};
  if (kind && ['image', 'document'].includes(kind)) {
    filter.kind = kind;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ originalName: regex }, { alt: regex }];
  }

  const items = await Media.find(filter).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { message: 'Media library retrieved', data: items });
});

export const uploadMedia = asyncHandler(async (req, res) => {
  const allowDocuments = req.query.allowDocuments === 'true';
  const files = req.files?.length ? req.files : req.file ? [req.file] : [];

  if (files.length === 0) {
    throw new ApiError(400, 'Please select a file to upload');
  }

  const uploaded = [];
  for (const file of files) {
    const media = await storeUploadedFile(file, {
      allowDocuments,
      alt: req.body?.alt || '',
      adminId: req.admin?._id,
    });
    uploaded.push(media);
  }

  await logActivity({
    action: 'upload',
    entityType: 'Media',
    entityId: uploaded[0]?._id,
    summary: `Uploaded ${uploaded.length} media file(s)`,
    adminId: req.admin?._id,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: `${uploaded.length} file(s) uploaded successfully`,
    data: uploaded.length === 1 ? uploaded[0] : uploaded,
  });
});

export const deleteMedia = asyncHandler(async (req, res) => {
  const deleted = await deleteMediaSafely(req.params.id);

  await logActivity({
    action: 'delete',
    entityType: 'Media',
    entityId: deleted._id,
    summary: `Deleted media "${deleted.originalName}"`,
    adminId: req.admin?._id,
  });

  return sendSuccess(res, { message: 'Media deleted successfully' });
});

export const getAdminResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne({ isCurrent: true }).lean();
  return sendSuccess(res, { message: 'Resume retrieved', data: resume || null });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF resume file');
  }

  const media = await storeUploadedFile(req.file, {
    allowDocuments: true,
    alt: req.body?.title || 'Resume CV',
    adminId: req.admin?._id,
  });

  if (media.kind !== 'document') {
    throw new ApiError(400, 'Resume must be a valid PDF document');
  }

  await Resume.updateMany({ isCurrent: true }, { $set: { isCurrent: false } });

  const resume = await Resume.create({
    title: req.body?.title?.trim() || 'Curriculum Vitae',
    file: {
      url: media.url,
      mediaId: media._id,
      originalName: media.originalName,
      bytes: media.bytes,
      mimeType: media.mimeType,
    },
    isVisible: req.body?.isVisible !== 'false',
    isCurrent: true,
    uploadedAt: new Date(),
  });

  await logActivity({
    action: 'upload',
    entityType: 'Resume',
    entityId: resume._id,
    summary: `Uploaded new resume "${media.originalName}"`,
    adminId: req.admin?._id,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Resume uploaded successfully',
    data: resume,
  });
});

export const updateResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOneAndUpdate(
    { isCurrent: true },
    { $set: req.body },
    { new: true }
  );
  if (!resume) {
    throw new ApiError(404, 'No active resume found');
  }
  return sendSuccess(res, { message: 'Resume updated successfully', data: resume });
});

export const deleteResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOneAndDelete({ isCurrent: true });
  if (!resume) {
    throw new ApiError(404, 'No active resume found');
  }
  if (resume.file?.mediaId) {
    await deleteMediaSafely(resume.file.mediaId).catch(() => {});
  }
  return sendSuccess(res, { message: 'Resume deleted successfully' });
});

export const listActivityLogs = asyncHandler(async (_req, res) => {
  const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(50).lean();
  return sendSuccess(res, { message: 'Activity logs retrieved', data: logs });
});
