import { Router } from 'express';
import Project from '../models/Project.js';
import ProjectCategory from '../models/ProjectCategory.js';
import Technology from '../models/Technology.js';
import SkillCategory from '../models/SkillCategory.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Certificate from '../models/Certificate.js';
import Achievement from '../models/Achievement.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadMediaFile } from '../middleware/upload.js';
import { createCrudHandlers } from '../controllers/crudFactory.js';
import {
  createProject,
  deleteProject,
  duplicateProject,
  getAdminProjectById,
  listAdminProjects,
  updateProject,
  updateProjectStatus,
} from '../controllers/project.controller.js';
import {
  deleteMedia,
  deleteMessage,
  deleteResume,
  getAdminProfile,
  getAdminResume,
  getAdminSettings,
  getDashboardStats,
  getMessageById,
  listActivityLogs,
  listMedia,
  listMessages,
  updateAdminProfile,
  updateAdminSettings,
  updateMessageStatus,
  updateResume,
  uploadMedia,
  uploadResume,
} from '../controllers/adminContent.controller.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  categorySchema,
  createProjectSchema,
  projectQuerySchema,
  projectStatusSchema,
  technologySchema,
  updateProjectSchema,
} from '../validators/project.validator.js';
import {
  achievementSchema,
  certificateSchema,
  educationSchema,
  experienceSchema,
  messageStatusSchema,
  profileSchema,
  resumeUpdateSchema,
  settingsSchema,
  skillCategorySchema,
  skillSchema,
} from '../validators/content.validator.js';

const router = Router();

// Every admin route requires valid HTTP-only JWT authentication
router.use(requireAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/activity-logs', listActivityLogs);

// Profile & Website Settings
router.get('/profile', getAdminProfile);
router.put('/profile', validate(profileSchema), updateAdminProfile);

router.get('/settings', getAdminSettings);
router.put('/settings', validate(settingsSchema), updateAdminSettings);

// Projects CRUD & Publishing
router.get('/projects', validate(projectQuerySchema, 'query'), listAdminProjects);
router.post('/projects', validate(createProjectSchema), createProject);
router.get('/projects/:id', validate(idParamSchema, 'params'), getAdminProjectById);
router.patch(
  '/projects/:id',
  validate(idParamSchema, 'params'),
  validate(updateProjectSchema),
  updateProject
);
router.patch(
  '/projects/:id/status',
  validate(idParamSchema, 'params'),
  validate(projectStatusSchema),
  updateProjectStatus
);
router.post('/projects/:id/duplicate', validate(idParamSchema, 'params'), duplicateProject);
router.delete('/projects/:id', validate(idParamSchema, 'params'), deleteProject);

// Categories (guard against deleting categories still referenced by projects)
const categoryCrud = createCrudHandlers(ProjectCategory, {
  entityName: 'Category',
  slugFromField: 'name',
  async beforeDelete(category) {
    const inUse = await Project.exists({ category: category._id });
    if (inUse) {
      throw new ApiError(409, 'Cannot delete category while projects reference it');
    }
  },
});
router.get('/categories', categoryCrud.list);
router.post('/categories', validate(categorySchema), categoryCrud.create);
router.patch(
  '/categories/:id',
  validate(idParamSchema, 'params'),
  validate(categorySchema.partial()),
  categoryCrud.update
);
router.delete('/categories/:id', validate(idParamSchema, 'params'), categoryCrud.remove);

// Technologies (guard against deleting technologies referenced by projects or experience)
const technologyCrud = createCrudHandlers(Technology, {
  entityName: 'Technology',
  slugFromField: 'name',
  async beforeDelete(tech) {
    const [usedInProject, usedInExp] = await Promise.all([
      Project.exists({ technologies: tech._id }),
      Experience.exists({ technologies: tech._id }),
    ]);
    if (usedInProject || usedInExp) {
      throw new ApiError(409, 'Cannot delete technology while referenced by projects or experience');
    }
  },
});
router.get('/technologies', technologyCrud.list);
router.post('/technologies', validate(technologySchema), technologyCrud.create);
router.patch(
  '/technologies/:id',
  validate(idParamSchema, 'params'),
  validate(technologySchema.partial()),
  technologyCrud.update
);
router.delete('/technologies/:id', validate(idParamSchema, 'params'), technologyCrud.remove);

// Skill Categories & Skills
const skillCategoryCrud = createCrudHandlers(SkillCategory, {
  entityName: 'Skill Category',
  slugFromField: 'name',
  async beforeDelete(cat) {
    const inUse = await Skill.exists({ category: cat._id });
    if (inUse) {
      throw new ApiError(409, 'Cannot delete skill category while skills belong to it');
    }
  },
});
router.get('/skill-categories', skillCategoryCrud.list);
router.post('/skill-categories', validate(skillCategorySchema), skillCategoryCrud.create);
router.patch(
  '/skill-categories/:id',
  validate(idParamSchema, 'params'),
  validate(skillCategorySchema.partial()),
  skillCategoryCrud.update
);
router.delete('/skill-categories/:id', validate(idParamSchema, 'params'), skillCategoryCrud.remove);

const skillCrud = createCrudHandlers(Skill, {
  entityName: 'Skill',
  populate: { path: 'category', select: 'name slug' },
});
router.get('/skills', skillCrud.list);
router.post('/skills', validate(skillSchema), skillCrud.create);
router.patch(
  '/skills/:id',
  validate(idParamSchema, 'params'),
  validate(skillSchema.partial()),
  skillCrud.update
);
router.delete('/skills/:id', validate(idParamSchema, 'params'), skillCrud.remove);

// Experience, Education, Certificates, Achievements
const experienceCrud = createCrudHandlers(Experience, {
  entityName: 'Experience',
  populate: { path: 'technologies', select: 'name slug color' },
  defaultSort: { displayOrder: 1, isCurrent: -1, startDate: -1 },
});
router.get('/experience', experienceCrud.list);
router.post('/experience', validate(experienceSchema), experienceCrud.create);
router.patch(
  '/experience/:id',
  validate(idParamSchema, 'params'),
  validate(experienceSchema.partial()),
  experienceCrud.update
);
router.delete('/experience/:id', validate(idParamSchema, 'params'), experienceCrud.remove);

const educationCrud = createCrudHandlers(Education, {
  entityName: 'Education',
  defaultSort: { displayOrder: 1, isCurrent: -1, startDate: -1 },
});
router.get('/education', educationCrud.list);
router.post('/education', validate(educationSchema), educationCrud.create);
router.patch(
  '/education/:id',
  validate(idParamSchema, 'params'),
  validate(educationSchema.partial()),
  educationCrud.update
);
router.delete('/education/:id', validate(idParamSchema, 'params'), educationCrud.remove);

const certificateCrud = createCrudHandlers(Certificate, {
  entityName: 'Certificate',
  defaultSort: { displayOrder: 1, issueDate: -1 },
});
router.get('/certificates', certificateCrud.list);
router.post('/certificates', validate(certificateSchema), certificateCrud.create);
router.patch(
  '/certificates/:id',
  validate(idParamSchema, 'params'),
  validate(certificateSchema.partial()),
  certificateCrud.update
);
router.delete('/certificates/:id', validate(idParamSchema, 'params'), certificateCrud.remove);

const achievementCrud = createCrudHandlers(Achievement, {
  entityName: 'Achievement',
  defaultSort: { displayOrder: 1, date: -1 },
});
router.get('/achievements', achievementCrud.list);
router.post('/achievements', validate(achievementSchema), achievementCrud.create);
router.patch(
  '/achievements/:id',
  validate(idParamSchema, 'params'),
  validate(achievementSchema.partial()),
  achievementCrud.update
);
router.delete('/achievements/:id', validate(idParamSchema, 'params'), achievementCrud.remove);

// Resume
router.get('/resume', getAdminResume);
router.post('/resume', uploadMediaFile.single('file'), uploadResume);
router.patch('/resume', validate(resumeUpdateSchema), updateResume);
router.delete('/resume', deleteResume);

// Media Library
router.get('/media', listMedia);
router.post('/media', uploadMediaFile.array('files', 10), uploadMedia);
router.delete('/media/:id', validate(idParamSchema, 'params'), deleteMedia);

// Contact Messages Inbox
router.get('/messages', listMessages);
router.get('/messages/:id', validate(idParamSchema, 'params'), getMessageById);
router.patch(
  '/messages/:id/status',
  validate(idParamSchema, 'params'),
  validate(messageStatusSchema),
  updateMessageStatus
);
router.delete('/messages/:id', validate(idParamSchema, 'params'), deleteMessage);

export default router;
