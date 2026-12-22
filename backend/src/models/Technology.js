import mongoose from 'mongoose';

const technologySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ['language', 'frontend', 'backend', 'database', 'devops', 'tool', 'other'],
      default: 'other',
    },
    iconUrl: { type: String, default: '', trim: true },
    iconMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    color: { type: String, default: '#8B5CF6', trim: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

technologySchema.index({ category: 1, displayOrder: 1, name: 1 });

export default mongoose.model('Technology', technologySchema);
