import mongoose from 'mongoose';

const mediaRefSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'primary',
      unique: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    professionalTitle: { type: String, required: true, trim: true, maxlength: 160 },
    shortIntroduction: { type: String, default: '', trim: true, maxlength: 500 },
    fullBiography: { type: String, default: '', trim: true, maxlength: 12000 },
    tagline: { type: String, default: '', trim: true, maxlength: 240 },
    availabilityStatus: {
      type: String,
      enum: ['available', 'open_to_offers', 'busy', 'unavailable'],
      default: 'available',
    },
    availabilityLabel: { type: String, default: 'Available for new opportunities', trim: true },
    location: { type: String, default: '', trim: true, maxlength: 160 },
    email: { type: String, default: '', trim: true, lowercase: true },
    yearsOfExperience: { type: Number, min: 0, max: 70, default: null },
    careerObjectives: { type: String, default: '', trim: true, maxlength: 2000 },
    technicalInterests: [{ type: String, trim: true }],
    personalInterests: [{ type: String, trim: true }],
    personalHighlights: [{ type: String, trim: true }],
    profileImage: { type: mediaRefSchema, default: () => ({}) },
    heroImage: { type: mediaRefSchema, default: () => ({}) },
    socialLinks: {
      github: { type: String, default: '', trim: true },
      linkedin: { type: String, default: '', trim: true },
      twitter: { type: String, default: '', trim: true },
      website: { type: String, default: '', trim: true },
      youtube: { type: String, default: '', trim: true },
      instagram: { type: String, default: '', trim: true },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);
