import Project from '../models/Project.js';
import ProjectCategory from '../models/ProjectCategory.js';
import Technology from '../models/Technology.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ensureUniqueSlug } from '../utils/slugify.js';
import { escapeRegex, sanitizeText } from '../utils/sanitize.js';
import { logActivity } from '../services/activityLog.service.js';

const PROJECT_POPULATE = [
  { path: 'category', select: 'name slug' },
  { path: 'technologies', select: 'name slug category iconUrl color' },
];

async function buildProjectFilter(query, { publicOnly = false } = {}) {
  const filter = {};

  if (publicOnly) {
    filter.publicationStatus = 'published';
  } else if (query.status) {
    filter.publicationStatus = query.status;
  }

  if (query.featured === 'true') {
    filter.isFeatured = true;
  } else if (query.featured === 'false') {
    filter.isFeatured = false;
  }

  if (query.category) {
    const cat = await ProjectCategory.findOne({ slug: query.category.toLowerCase() }).lean();
    if (cat) {
      filter.category = cat._id;
    } else if (/^[0-9a-fA-F]{24}$/.test(query.category)) {
      filter.category = query.category;
    } else {
      filter.category = null;
    }
  }

  if (query.technology) {
    const tech = await Technology.findOne({ slug: query.technology.toLowerCase() }).lean();
    if (tech) {
      filter.technologies = tech._id;
    } else if (/^[0-9a-fA-F]{24}$/.test(query.technology)) {
      filter.technologies = query.technology;
    } else {
      filter.technologies = { $in: [] };
    }
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { title: regex },
      { shortDescription: regex },
      { fullDescription: regex },
      { features: regex },
    ];
  }

  return filter;
}

function getSortOption(sort) {
  if (sort === 'oldest') return { createdAt: 1 };
  if (sort === 'order') return { displayOrder: 1, createdAt: -1 };
  return { isFeatured: -1, createdAt: -1 };
}

function sanitizeProjectPayload(body) {
  const payload = { ...body };
  if (payload.fullDescription !== undefined) {
    payload.fullDescription = sanitizeText(payload.fullDescription);
  }
  if (payload.problemStatement !== undefined) {
    payload.problemStatement = sanitizeText(payload.problemStatement);
  }
  if (payload.solution !== undefined) {
    payload.solution = sanitizeText(payload.solution);
  }
  if (payload.implementation !== undefined) {
    payload.implementation = sanitizeText(payload.implementation);
  }
  return payload;
}

export const listPublicProjects = asyncHandler(async (req, res) => {
  const { page, limit, sort } = req.query;
  const filter = await buildProjectFilter(req.query, { publicOnly: true });
  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .populate(PROJECT_POPULATE)
      .sort(getSortOption(sort))
      .skip(skip)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Published projects retrieved',
    data: projects,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

export const listFeaturedProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find({
    publicationStatus: 'published',
    isFeatured: true,
  })
    .populate(PROJECT_POPULATE)
    .sort({ displayOrder: 1, publishedAt: -1, createdAt: -1 })
    .limit(6)
    .lean();

  return sendSuccess(res, {
    message: 'Featured projects retrieved',
    data: projects,
  });
});

export const getPublicProjectBySlug = asyncHandler(async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug.toLowerCase(),
    publicationStatus: 'published',
  })
    .populate(PROJECT_POPULATE)
    .lean();

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const related = await Project.find({
    _id: { $ne: project._id },
    publicationStatus: 'published',
    ...(project.category ? { category: project.category._id } : {}),
  })
    .populate(PROJECT_POPULATE)
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(3)
    .lean();

  return sendSuccess(res, {
    message: 'Project retrieved',
    data: { project, related },
  });
});

export const listAdminProjects = asyncHandler(async (req, res) => {
  const { page, limit, sort } = req.query;
  const filter = await buildProjectFilter(req.query, { publicOnly: false });
  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .populate(PROJECT_POPULATE)
      .sort(getSortOption(sort))
      .skip(skip)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    message: 'Admin projects retrieved',
    data: projects,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

export const getAdminProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).populate(PROJECT_POPULATE).lean();
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }
  return sendSuccess(res, { message: 'Project retrieved', data: project });
});

export const createProject = asyncHandler(async (req, res) => {
  const payload = sanitizeProjectPayload(req.body);
  payload.slug = await ensureUniqueSlug(Project, payload.slug || payload.title);

  if (payload.publicationStatus === 'published' && !payload.publishedAt) {
    payload.publishedAt = new Date();
  }

  const created = await Project.create(payload);
  const populated = await Project.findById(created._id).populate(PROJECT_POPULATE).lean();

  await logActivity({
    action: payload.publicationStatus === 'published' ? 'publish' : 'create',
    entityType: 'Project',
    entityId: created._id,
    summary: `Created project "${created.title}" (${created.publicationStatus})`,
    adminId: req.admin?._id,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Project created successfully',
    data: populated,
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const payload = sanitizeProjectPayload(req.body);
  if (payload.slug || payload.title) {
    payload.slug = await ensureUniqueSlug(
      Project,
      payload.slug || payload.title,
      project._id
    );
  }

  if (payload.publicationStatus === 'published' && !project.publishedAt) {
    payload.publishedAt = new Date();
  }

  Object.assign(project, payload);
  await project.save();

  const populated = await Project.findById(project._id).populate(PROJECT_POPULATE).lean();

  await logActivity({
    action: 'update',
    entityType: 'Project',
    entityId: project._id,
    summary: `Updated project "${project.title}"`,
    adminId: req.admin?._id,
  });

  return sendSuccess(res, {
    message: 'Project updated successfully',
    data: populated,
  });
});

export const updateProjectStatus = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  project.publicationStatus = req.body.publicationStatus;
  if (project.publicationStatus === 'published' && !project.publishedAt) {
    project.publishedAt = new Date();
  }
  await project.save();

  await logActivity({
    action: project.publicationStatus === 'published' ? 'publish' : project.publicationStatus === 'archived' ? 'archive' : 'unpublish',
    entityType: 'Project',
    entityId: project._id,
    summary: `Changed "${project.title}" status to ${project.publicationStatus}`,
    adminId: req.admin?._id,
  });

  return sendSuccess(res, {
    message: `Project marked as ${project.publicationStatus}`,
    data: project,
  });
});

export const duplicateProject = asyncHandler(async (req, res) => {
  const source = await Project.findById(req.params.id).lean();
  if (!source) {
    throw new ApiError(404, 'Project not found');
  }

  const { _id, createdAt, updatedAt, publishedAt, ...rest } = source;
  const title = `${source.title} (Copy)`;
  const slug = await ensureUniqueSlug(Project, `${source.slug}-copy`);

  const duplicated = await Project.create({
    ...rest,
    title,
    slug,
    publicationStatus: 'draft',
    isFeatured: false,
    publishedAt: null,
  });

  const populated = await Project.findById(duplicated._id).populate(PROJECT_POPULATE).lean();

  await logActivity({
    action: 'create',
    entityType: 'Project',
    entityId: duplicated._id,
    summary: `Duplicated project "${source.title}" as draft`,
    adminId: req.admin?._id,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Project duplicated as draft',
    data: populated,
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  await project.deleteOne();

  await logActivity({
    action: 'delete',
    entityType: 'Project',
    entityId: project._id,
    summary: `Deleted project "${project.title}"`,
    adminId: req.admin?._id,
  });

  return sendSuccess(res, { message: 'Project deleted successfully' });
});
