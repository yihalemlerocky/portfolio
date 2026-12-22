import { Router } from 'express';
import {
  getPublicProjectBySlug,
  listFeaturedProjects,
  listPublicProjects,
} from '../controllers/project.controller.js';
import {
  downloadPublicResume,
  getPublicAchievements,
  getPublicCertificates,
  getPublicEducation,
  getPublicProfile,
  getPublicProjectFilters,
  getPublicResume,
  getPublicSettings,
  getPublicSkillCategories,
  getPublicSkills,
  submitContactMessage,
} from '../controllers/public.controller.js';
import { contactRateLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { contactSchema } from '../validators/content.validator.js';
import { projectQuerySchema } from '../validators/project.validator.js';

const router = Router();

router.get('/profile', getPublicProfile);
router.get('/settings/public', getPublicSettings);

router.get('/projects', validate(projectQuerySchema, 'query'), listPublicProjects);
router.get('/projects/featured', listFeaturedProjects);
router.get('/projects/filters', getPublicProjectFilters);
router.get('/projects/:slug', getPublicProjectBySlug);

router.get('/skills', getPublicSkills);
router.get('/skill-categories', getPublicSkillCategories);
router.get('/education', getPublicEducation);
router.get('/certificates', getPublicCertificates);
router.get('/achievements', getPublicAchievements);

router.get('/resume', getPublicResume);
router.get('/resume/download', downloadPublicResume);

router.post('/contact', contactRateLimiter, validate(contactSchema), submitContactMessage);

export default router;
