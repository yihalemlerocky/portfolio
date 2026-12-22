import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    file: {
      url: { type: String, required: true },
      mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
      originalName: { type: String, default: '' },
      bytes: { type: Number, default: 0 },
      mimeType: { type: String, default: 'application/pdf' },
    },
    isVisible: { type: Boolean, default: true },
    isCurrent: { type: Boolean, default: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

resumeSchema.index({ isCurrent: 1, isVisible: 1 });

export default mongoose.model('Resume', resumeSchema);
