import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institutionName: { type: String, required: true, trim: true, maxlength: 160 },
    institutionLogo: {
      url: { type: String, default: '' },
      mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
      alt: { type: String, default: '' },
    },
    degree: { type: String, required: true, trim: true, maxlength: 140 },
    fieldOfStudy: { type: String, default: '', trim: true, maxlength: 140 },
    location: { type: String, default: '', trim: true, maxlength: 140 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    achievements: [{ type: String, trim: true }],
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

educationSchema.index({ isVisible: 1, displayOrder: 1, startDate: -1 });

export default mongoose.model('Education', educationSchema);
