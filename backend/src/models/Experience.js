import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    position: { type: String, required: true, trim: true, maxlength: 140 },
    companyName: { type: String, required: true, trim: true, maxlength: 140 },
    companyLogo: {
      url: { type: String, default: '' },
      mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
      alt: { type: String, default: '' },
    },
    employmentType: {
      type: String,
      enum: ['full_time', 'part_time', 'internship', 'freelance', 'contract', 'volunteer', 'personal'],
      default: 'full_time',
    },
    location: { type: String, default: '', trim: true, maxlength: 140 },
    locationType: {
      type: String,
      enum: ['on_site', 'remote', 'hybrid'],
      default: 'remote',
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    responsibilities: [{ type: String, trim: true }],
    achievements: [{ type: String, trim: true }],
    technologies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Technology' }],
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

experienceSchema.index({ isVisible: 1, displayOrder: 1, startDate: -1 });

export default mongoose.model('Experience', experienceSchema);
