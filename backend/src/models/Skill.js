import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkillCategory',
      required: true,
    },
    iconUrl: { type: String, default: '', trim: true },
    iconMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    description: { type: String, default: '', trim: true, maxlength: 300 },
    proficiency: { type: Number, min: 0, max: 100, default: null },
    yearsLabel: { type: String, default: '', trim: true, maxlength: 40 },
    displayOrder: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

skillSchema.index({ category: 1, isVisible: 1, displayOrder: 1 });

export default mongoose.model('Skill', skillSchema);
