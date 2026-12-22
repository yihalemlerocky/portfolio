import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    organization: { type: String, required: true, trim: true, maxlength: 160 },
    date: { type: Date, required: true },
    description: { type: String, default: '', trim: true, maxlength: 1200 },
    supportingImage: {
      url: { type: String, default: '' },
      mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
      alt: { type: String, default: '' },
    },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

achievementSchema.index({ isVisible: 1, displayOrder: 1, date: -1 });

export default mongoose.model('Achievement', achievementSchema);
