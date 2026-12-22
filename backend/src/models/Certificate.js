import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    issuingOrganization: { type: String, required: true, trim: true, maxlength: 160 },
    issueDate: { type: Date, required: true },
    expirationDate: { type: Date, default: null },
    credentialId: { type: String, default: '', trim: true, maxlength: 120 },
    credentialUrl: { type: String, default: '', trim: true },
    file: {
      url: { type: String, default: '' },
      mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
      mimeType: { type: String, default: '' },
      alt: { type: String, default: '' },
    },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

certificateSchema.index({ isVisible: 1, displayOrder: 1, issueDate: -1 });

export default mongoose.model('Certificate', certificateSchema);
