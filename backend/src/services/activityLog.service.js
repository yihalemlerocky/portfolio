import ActivityLog from '../models/ActivityLog.js';

/**
 * Records an admin audit trail entry without blocking the primary request on failure.
 */
export async function logActivity({ action, entityType, entityId = '', summary, adminId = null }) {
  try {
    await ActivityLog.create({
      action,
      entityType,
      entityId: String(entityId || ''),
      summary,
      admin: adminId,
    });
  } catch (err) {
    console.warn('[ActivityLog] Failed to record activity:', err.message);
  }
}
