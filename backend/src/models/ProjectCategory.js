import mongoose from 'mongoose';

const projectCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '', trim: true, maxlength: 300 },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

projectCategorySchema.index({ displayOrder: 1, name: 1 });

export default mongoose.model('ProjectCategory', projectCategorySchema);
