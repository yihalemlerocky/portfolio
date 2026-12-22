import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ensureUniqueSlug } from '../utils/slugify.js';
import { logActivity } from '../services/activityLog.service.js';

/**
 * Generates standardized CRUD handlers for portfolio collections to eliminate duplication.
 */
export function createCrudHandlers(Model, {
  entityName,
  populate = '',
  defaultSort = { displayOrder: 1, createdAt: -1 },
  slugFromField = null,
  beforeDelete = null,
} = {}) {
  const list = asyncHandler(async (req, res) => {
    let query = Model.find().sort(defaultSort);
    if (populate) query = query.populate(populate);
    const items = await query.lean();

    return sendSuccess(res, {
      message: `${entityName} list retrieved`,
      data: items,
    });
  });

  const getById = asyncHandler(async (req, res) => {
    let query = Model.findById(req.params.id);
    if (populate) query = query.populate(populate);
    const item = await query.lean();

    if (!item) {
      throw new ApiError(404, `${entityName} not found`);
    }

    return sendSuccess(res, {
      message: `${entityName} retrieved`,
      data: item,
    });
  });

  const create = asyncHandler(async (req, res) => {
    const payload = { ...req.body };
    if (slugFromField) {
      payload.slug = await ensureUniqueSlug(
        Model,
        payload.slug || payload[slugFromField]
      );
    }

    const created = await Model.create(payload);
    const populated = populate
      ? await Model.findById(created._id).populate(populate).lean()
      : created.toObject();

    await logActivity({
      action: 'create',
      entityType: entityName,
      entityId: created._id,
      summary: `Created ${entityName}: ${payload.title || payload.name || payload.position || payload.degree || created._id}`,
      adminId: req.admin?._id,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: `${entityName} created successfully`,
      data: populated,
    });
  });

  const update = asyncHandler(async (req, res) => {
    const existing = await Model.findById(req.params.id);
    if (!existing) {
      throw new ApiError(404, `${entityName} not found`);
    }

    const payload = { ...req.body };
    if (slugFromField && (payload.slug || payload[slugFromField])) {
      payload.slug = await ensureUniqueSlug(
        Model,
        payload.slug || payload[slugFromField],
        existing._id
      );
    }

    Object.assign(existing, payload);
    await existing.save();

    const populated = populate
      ? await Model.findById(existing._id).populate(populate).lean()
      : existing.toObject();

    await logActivity({
      action: 'update',
      entityType: entityName,
      entityId: existing._id,
      summary: `Updated ${entityName}: ${existing.title || existing.name || existing.position || existing.degree || existing._id}`,
      adminId: req.admin?._id,
    });

    return sendSuccess(res, {
      message: `${entityName} updated successfully`,
      data: populated,
    });
  });

  const remove = asyncHandler(async (req, res) => {
    const existing = await Model.findById(req.params.id);
    if (!existing) {
      throw new ApiError(404, `${entityName} not found`);
    }

    if (beforeDelete) {
      await beforeDelete(existing);
    }

    await existing.deleteOne();

    await logActivity({
      action: 'delete',
      entityType: entityName,
      entityId: existing._id,
      summary: `Deleted ${entityName}: ${existing.title || existing.name || existing.position || existing.degree || existing._id}`,
      adminId: req.admin?._id,
    });

    return sendSuccess(res, {
      message: `${entityName} deleted successfully`,
    });
  });

  return { list, getById, create, update, remove };
}
