import mongoose from 'mongoose';

const imageAssetSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const galleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    caption: { type: String, default: '', trim: true, maxlength: 240 },
    alt: { type: String, default: '', trim: true, maxlength: 240 },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 400 },
    fullDescription: { type: String, default: '', trim: true, maxlength: 15000 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProjectCategory',
      default: null,
    },
    technologies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Technology',
      },
    ],
    thumbnail: { type: imageAssetSchema, default: () => ({}) },
    coverImage: { type: imageAssetSchema, default: () => ({}) },
    gallery: [galleryItemSchema],
    features: [{ type: String, trim: true }],
    problemStatement: { type: String, default: '', trim: true },
    solution: { type: String, default: '', trim: true },
    role: { type: String, default: '', trim: true, maxlength: 200 },
    challenges: { type: String, default: '', trim: true },
    implementation: { type: String, default: '', trim: true },
    lessonsLearned: { type: String, default: '', trim: true },
    githubUrl: { type: String, default: '', trim: true },
    frontendGithubUrl: { type: String, default: '', trim: true },
    backendGithubUrl: { type: String, default: '', trim: true },
    liveDemoUrl: { type: String, default: '', trim: true },
    documentationUrl: { type: String, default: '', trim: true },
    videoUrl: { type: String, default: '', trim: true },
    startDate: { type: Date, default: null },
    completionDate: { type: Date, default: null },
    projectStatus: {
      type: String,
      enum: ['completed', 'in_progress', 'planned', 'maintained'],
      default: 'completed',
    },
    publicationStatus: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
    isFeatured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

projectSchema.index({ publicationStatus: 1, isFeatured: -1, displayOrder: 1, createdAt: -1 });
projectSchema.index({ category: 1, publicationStatus: 1 });
projectSchema.index({ title: 'text', shortDescription: 'text', fullDescription: 'text' });

export default mongoose.model('Project', projectSchema);
