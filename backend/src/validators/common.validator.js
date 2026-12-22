import { z } from 'zod';
import { isSafeHttpUrl } from '../utils/sanitize.js';

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');

export const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => !val || val.startsWith('/uploads/') || isSafeHttpUrl(val),
    'URL must use http://, https://, or a valid /uploads/ path'
  )
  .optional()
  .default('');

export const mediaRefSchema = z
  .object({
    url: safeUrlSchema,
    mediaId: objectIdSchema.nullable().optional().default(null),
    alt: z.string().trim().max(240).optional().default(''),
  })
  .optional()
  .default({ url: '', mediaId: null, alt: '' });

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().max(120).optional().default(''),
});

export const idParamSchema = z.object({
  id: objectIdSchema,
});
