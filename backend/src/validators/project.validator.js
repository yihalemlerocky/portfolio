import { z } from 'zod';
import { mediaRefSchema, objectIdSchema, safeUrlSchema } from './common.validator.js';

const galleryItemSchema = z.object({
  url: z.string().trim().min(1),
  mediaId: objectIdSchema.nullable().optional().default(null),
  caption: z.string().trim().max(240).optional().default(''),
  alt: z.string().trim().max(240).optional().default(''),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
});

export const createProjectSchema = z.object({
  title: z.string().trim().min(2, 'Project title is required').max(160),
  slug: z.string().trim().max(180).optional().default(''),
  shortDescription: z
    .string()
    .trim()
    .min(10, 'Short description must be at least 10 characters')
    .max(400),
  fullDescription: z.string().trim().max(15000).optional().default(''),
  category: objectIdSchema.nullable().optional().default(null),
  technologies: z.array(objectIdSchema).optional().default([]),
  thumbnail: mediaRefSchema,
  coverImage: mediaRefSchema,
  gallery: z.array(galleryItemSchema).optional().default([]),
  features: z.array(z.string().trim().max(300)).optional().default([]),
  problemStatement: z.string().trim().max(5000).optional().default(''),
  solution: z.string().trim().max(5000).optional().default(''),
  role: z.string().trim().max(200).optional().default(''),
  challenges: z.string().trim().max(5000).optional().default(''),
  implementation: z.string().trim().max(5000).optional().default(''),
  lessonsLearned: z.string().trim().max(5000).optional().default(''),
  githubUrl: safeUrlSchema,
  frontendGithubUrl: safeUrlSchema,
  backendGithubUrl: safeUrlSchema,
  liveDemoUrl: safeUrlSchema,
  documentationUrl: safeUrlSchema,
  videoUrl: safeUrlSchema,
  startDate: z.coerce.date().nullable().optional().default(null),
  completionDate: z.coerce.date().nullable().optional().default(null),
  projectStatus: z
    .enum(['completed', 'in_progress', 'planned', 'maintained'])
    .optional()
    .default('completed'),
  publicationStatus: z
    .enum(['draft', 'published', 'archived'])
    .optional()
    .default('draft'),
  isFeatured: z.boolean().optional().default(false),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
});

export const updateProjectSchema = createProjectSchema.partial();

export const projectStatusSchema = z.object({
  publicationStatus: z.enum(['draft', 'published', 'archived']),
});

export const projectQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
  search: z.string().trim().max(120).optional().default(''),
  category: z.string().trim().max(100).optional().default(''),
  technology: z.string().trim().max(100).optional().default(''),
  featured: z.enum(['true', 'false', '']).optional().default(''),
  status: z.enum(['draft', 'published', 'archived', '']).optional().default(''),
  sort: z.enum(['newest', 'oldest', 'order']).optional().default('newest'),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z.string().trim().max(100).optional().default(''),
  description: z.string().trim().max(300).optional().default(''),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const technologySchema = z.object({
  name: z.string().trim().min(1, 'Technology name is required').max(80),
  slug: z.string().trim().max(100).optional().default(''),
  category: z
    .enum(['language', 'frontend', 'backend', 'database', 'devops', 'tool', 'other'])
    .optional()
    .default('other'),
  iconUrl: safeUrlSchema,
  iconMediaId: objectIdSchema.nullable().optional().default(null),
  color: z.string().trim().max(30).optional().default('#8B5CF6'),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
});
