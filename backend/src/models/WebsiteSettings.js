import mongoose from 'mongoose';

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'primary', unique: true },
    websiteName: { type: String, default: 'DevPortfolio', trim: true, maxlength: 120 },
    websiteDescription: { type: String, default: '', trim: true, maxlength: 400 },
    logo: {
      url: { type: String, default: '' },
      mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    },
    favicon: {
      url: { type: String, default: '' },
      mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    },
    seoTitle: { type: String, default: '', trim: true, maxlength: 160 },
    seoDescription: { type: String, default: '', trim: true, maxlength: 320 },
    socialSharingImage: {
      url: { type: String, default: '' },
      mediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    },
    contactEmail: { type: String, default: '', trim: true, lowercase: true },
    socialLinks: {
      github: { type: String, default: '', trim: true },
      linkedin: { type: String, default: '', trim: true },
      twitter: { type: String, default: '', trim: true },
      website: { type: String, default: '', trim: true },
      youtube: { type: String, default: '', trim: true },
      instagram: { type: String, default: '', trim: true },
    },
    footerText: { type: String, default: '', trim: true, maxlength: 300 },
    copyrightText: { type: String, default: '', trim: true, maxlength: 200 },
    defaultTheme: { type: String, enum: ['dark'], default: 'dark' },
    sectionVisibility: {
      hero: { type: Boolean, default: true },
      about: { type: Boolean, default: true },
      featuredProjects: { type: Boolean, default: true },
      skills: { type: Boolean, default: true },
      experience: { type: Boolean, default: true },
      education: { type: Boolean, default: true },
      certifications: { type: Boolean, default: true },
      achievements: { type: Boolean, default: true },
      contact: { type: Boolean, default: true },
    },
    homepageSectionOrder: {
      type: [String],
      default: [
        'hero',
        'about',
        'featuredProjects',
        'skills',
        'experience',
        'education',
        'certifications',
        'contact',
      ],
    },
    navigationLinks: {
      type: [
        {
          label: { type: String, required: true, trim: true },
          path: { type: String, required: true, trim: true },
          isVisible: { type: Boolean, default: true },
          displayOrder: { type: Number, default: 0 },
        },
      ],
      default: [
        { label: 'Home', path: '/', isVisible: true, displayOrder: 0 },
        { label: 'About', path: '/about', isVisible: true, displayOrder: 1 },
        { label: 'Skills', path: '/skills', isVisible: true, displayOrder: 2 },
        { label: 'Projects', path: '/projects', isVisible: true, displayOrder: 3 },
        { label: 'Experience', path: '/experience', isVisible: true, displayOrder: 4 },
        { label: 'Education', path: '/education', isVisible: true, displayOrder: 5 },
        { label: 'Contact', path: '/contact', isVisible: true, displayOrder: 6 },
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
