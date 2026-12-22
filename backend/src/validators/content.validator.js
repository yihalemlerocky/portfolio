import { z } from 'zod';
import { mediaRefSchema, objectIdSchema, safeUrlSchema } from './common.validator.js';

const socialLinksSchema = z
  .object({
    github: safeUrlSchema,
    linkedin: safeUrlSchema,
    twitter: safeUrlSchema,
    website: safeUrlSchema,
    youtube: safeUrlSchema,
    instagram: safeUrlSchema,
  })
  .optional()
  .default({});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  professionalTitle: z.string().trim().min(2, 'Professional title is required').max(160),
  shortIntroduction: z.string().trim().max(500).optional().default(''),
  fullBiography: z.string().trim().max(12000).optional().default(''),
  tagline: z.string().trim().max(240).optional().default(''),
  availabilityStatus: z
    .enum(['available', 'open_to_offers', 'busy', 'unavailable'])
    .optional()
    .default('available'),
  availabilityLabel: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().max(160).optional().default(''),
  email: z.string().trim().email('Invalid email').or(z.literal('')).optional().default(''),
  yearsOfExperience: z.coerce.number().int().min(0).max(70).nullable().optional().default(null),
  careerObjectives: z.string().trim().max(2000).optional().default(''),
  technicalInterests: z.array(z.string().trim().max(120)).optional().default([]),
  personalInterests: z.array(z.string().trim().max(120)).optional().default([]),
  personalHighlights: z.array(z.string().trim().max(240)).optional().default([]),
  profileImage: mediaRefSchema,
  heroImage: mediaRefSchema,
  socialLinks: socialLinksSchema,
});

export const skillCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z.string().trim().max(100).optional().default(''),
  description: z.string().trim().max(300).optional().default(''),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required').max(80),
  category: objectIdSchema,
  iconUrl: safeUrlSchema,
  iconMediaId: objectIdSchema.nullable().optional().default(null),
  description: z.string().trim().max(300).optional().default(''),
  proficiency: z.coerce.number().int().min(0).max(100).nullable().optional().default(null),
  yearsLabel: z.string().trim().max(40).optional().default(''),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isFeatured: z.boolean().optional().default(false),
  isVisible: z.boolean().optional().default(true),
});

export const experienceSchema = z.object({
  position: z.string().trim().min(2, 'Position is required').max(140),
  companyName: z.string().trim().min(2, 'Company name is required').max(140),
  companyLogo: mediaRefSchema,
  employmentType: z
    .enum(['full_time', 'part_time', 'internship', 'freelance', 'contract', 'volunteer', 'personal'])
    .optional()
    .default('full_time'),
  location: z.string().trim().max(140).optional().default(''),
  locationType: z.enum(['on_site', 'remote', 'hybrid']).optional().default('remote'),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().optional().default(null),
  isCurrent: z.boolean().optional().default(false),
  description: z.string().trim().max(2000).optional().default(''),
  responsibilities: z.array(z.string().trim().max(400)).optional().default([]),
  achievements: z.array(z.string().trim().max(400)).optional().default([]),
  technologies: z.array(objectIdSchema).optional().default([]),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const educationSchema = z.object({
  institutionName: z.string().trim().min(2, 'Institution name is required').max(160),
  institutionLogo: mediaRefSchema,
  degree: z.string().trim().min(2, 'Degree is required').max(140),
  fieldOfStudy: z.string().trim().max(140).optional().default(''),
  location: z.string().trim().max(140).optional().default(''),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().optional().default(null),
  isCurrent: z.boolean().optional().default(false),
  description: z.string().trim().max(2000).optional().default(''),
  achievements: z.array(z.string().trim().max(400)).optional().default([]),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const certificateSchema = z.object({
  title: z.string().trim().min(2, 'Certificate title is required').max(180),
  issuingOrganization: z.string().trim().min(2, 'Issuing organization is required').max(160),
  issueDate: z.coerce.date(),
  expirationDate: z.coerce.date().nullable().optional().default(null),
  credentialId: z.string().trim().max(120).optional().default(''),
  credentialUrl: safeUrlSchema,
  file: z
    .object({
      url: safeUrlSchema,
      mediaId: objectIdSchema.nullable().optional().default(null),
      mimeType: z.string().trim().max(100).optional().default(''),
      alt: z.string().trim().max(240).optional().default(''),
    })
    .optional()
    .default({ url: '', mediaId: null, mimeType: '', alt: '' }),
  description: z.string().trim().max(1000).optional().default(''),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const achievementSchema = z.object({
  title: z.string().trim().min(2, 'Achievement title is required').max(180),
  organization: z.string().trim().min(2, 'Organization is required').max(160),
  date: z.coerce.date(),
  description: z.string().trim().max(1200).optional().default(''),
  supportingImage: mediaRefSchema,
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(180),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
  website: z.string().max(0).optional().default(''), // Honeypot field for spam bots
});

export const messageStatusSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']),
});

export const settingsSchema = z.object({
  websiteName: z.string().trim().min(1).max(120).optional(),
  websiteDescription: z.string().trim().max(400).optional(),
  logo: z
    .object({ url: safeUrlSchema, mediaId: objectIdSchema.nullable().optional().default(null) })
    .optional(),
  favicon: z
    .object({ url: safeUrlSchema, mediaId: objectIdSchema.nullable().optional().default(null) })
    .optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  socialSharingImage: z
    .object({ url: safeUrlSchema, mediaId: objectIdSchema.nullable().optional().default(null) })
    .optional(),
  contactEmail: z.string().trim().email().or(z.literal('')).optional(),
  socialLinks: socialLinksSchema,
  footerText: z.string().trim().max(300).optional(),
  copyrightText: z.string().trim().max(200).optional(),
  sectionVisibility: z
    .object({
      hero: z.boolean(),
      about: z.boolean(),
      featuredProjects: z.boolean(),
      skills: z.boolean(),
      experience: z.boolean(),
      education: z.boolean(),
      certifications: z.boolean(),
      achievements: z.boolean(),
      contact: z.boolean(),
    })
    .partial()
    .optional(),
  homepageSectionOrder: z.array(z.string().trim()).optional(),
  navigationLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        path: z.string().trim().min(1).max(100),
        isVisible: z.boolean().default(true),
        displayOrder: z.coerce.number().int().min(0).default(0),
      })
    )
    .optional(),
});

export const resumeUpdateSchema = z.object({
  title: z.string().trim().min(2).max(140).optional(),
  isVisible: z.boolean().optional(),
});
