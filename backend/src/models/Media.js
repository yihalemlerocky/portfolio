import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true, trim: true },
    filename: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, unique: true, trim: true },
    url: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true },
    bytes: { type: Number, required: true, min: 0 },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    kind: {
      type: String,
      enum: ['image', 'document'],
      required: true,
    },
    storageDriver: {
      type: String,
      enum: ['local', 'cloudinary'],
      required: true,
    },
    alt: { type: String, default: '', trim: true, maxlength: 240 },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  { timestamps: true }
);

mediaSchema.index({ kind: 1, createdAt: -1 });

export default mongoose.model('Media', mediaSchema);
