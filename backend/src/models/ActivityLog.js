import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['create', 'update', 'delete', 'publish', 'unpublish', 'archive', 'login', 'logout', 'upload'],
      required: true,
    },
    entityType: { type: String, required: true, trim: true },
    entityId: { type: String, default: '' },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

export default mongoose.model('ActivityLog', activityLogSchema);
