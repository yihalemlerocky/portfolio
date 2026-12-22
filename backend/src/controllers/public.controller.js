import crypto from 'node:crypto';
import path from 'node:path';
import Profile from '../models/Profile.js';
import ProjectCategory from '../models/ProjectCategory.js';
import Technology from '../models/Technology.js';
import SkillCategory from '../models/SkillCategory.js';
import Skill from '../models/Skill.js';
import Education from '../models/Education.js';
import Certificate from '../models/Certificate.js';
import Achievement from '../models/Achievement.js';
import Resume from '../models/Resume.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import ContactMessage from '../models/ContactMessage.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeText } from '../utils/sanitize.js';
import { LOCAL_UPLOADS_DIR } from '../services/storage.service.js';

export const getPublicProfile = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne({ key: 'primary' }).lean();
  return sendSuccess(res, {
    message: 'Profile retrieved',
    data: profile || null,
  });
});

export const getPublicProjectFilters = asyncHandler(async (_req, res) => {
  const [categories, technologies] = await Promise.all([
    ProjectCategory.find({ isVisible: true }).sort({ displayOrder: 1, name: 1 }).lean(),
    Technology.find().sort({ displayOrder: 1, name: 1 }).lean(),
  ]);

  return sendSuccess(res, {
    message: 'Project filters retrieved',
    data: { categories, technologies },
  });
});

export const getPublicSkillCategories = asyncHandler(async (_req, res) => {
  const categories = await SkillCategory.find({ isVisible: true })
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  return sendSuccess(res, {
    message: 'Skill categories retrieved',
    data: categories,
  });
});

export const getPublicSkills = asyncHandler(async (_req, res) => {
  const [categories, skills] = await Promise.all([
    SkillCategory.find({ isVisible: true }).sort({ displayOrder: 1, name: 1 }).lean(),
    Skill.find({ isVisible: true })
      .populate('category', 'name slug displayOrder')
      .sort({ displayOrder: 1, name: 1 })
      .lean(),
  ]);

  return sendSuccess(res, {
    message: 'Skills retrieved',
    data: { categories, skills },
  });
});

export const getPublicEducation = asyncHandler(async (_req, res) => {
  const items = await Education.find({ isVisible: true })
    .sort({ displayOrder: 1, isCurrent: -1, startDate: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Education records retrieved',
    data: items,
  });
});

export const getPublicCertificates = asyncHandler(async (_req, res) => {
  const items = await Certificate.find({ isVisible: true })
    .sort({ displayOrder: 1, issueDate: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Certificates retrieved',
    data: items,
  });
});

export const getPublicAchievements = asyncHandler(async (_req, res) => {
  const items = await Achievement.find({ isVisible: true })
    .sort({ displayOrder: 1, date: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Achievements retrieved',
    data: items,
  });
});

export const getPublicResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne({ isCurrent: true, isVisible: true }).lean();
  return sendSuccess(res, {
    message: 'Resume retrieved',
    data: resume || null,
  });
});

export const downloadPublicResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne({ isCurrent: true, isVisible: true }).lean();
  if (!resume || !resume.file?.url) {
    throw new ApiError(404, 'No published resume is currently available');
  }

  if (resume.file.url.startsWith('/uploads/')) {
    const filename = path.basename(resume.file.url);
    const fullPath = path.join(LOCAL_UPLOADS_DIR, filename);
    return res.download(fullPath, resume.file.originalName || 'resume.pdf');
  }

  return res.redirect(resume.file.url);
});

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await WebsiteSettings.findOne({ key: 'primary' }).lean();
  return sendSuccess(res, {
    message: 'Public settings retrieved',
    data: settings || null,
  });
});

export const submitContactMessage = asyncHandler(async (req, res) => {
  // Honeypot check: silently succeed without saving if bot filled hidden field
  if (req.body.website) {
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Thank you for your message. I will get back to you soon.',
    });
  }

  const ipHash = req.ip
    ? crypto.createHash('sha256').update(req.ip).digest('hex').slice(0, 16)
    : '';

  const created = await ContactMessage.create({
    fullName: sanitizeText(req.body.fullName),
    email: req.body.email.trim().toLowerCase(),
    subject: sanitizeText(req.body.subject),
    message: sanitizeText(req.body.message),
    status: 'unread',
    ipHash,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Message sent successfully. Thank you for reaching out!',
    data: { id: created._id },
  });
});
