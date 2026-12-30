const mongoose = require('mongoose');

const CATEGORIES = [
  'Software Developer',
  'Web Developer',
  'Mobile App Developer',
  'UI/UX Designer',
  'Graphic Designer',
  'Product Designer',
  'Freelancer',
  'Other',
];

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, default: 'General', trim: true, maxlength: 60 },
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
  },
  { _id: false }
);

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, default: '', trim: true, maxlength: 200 },
    degree: { type: String, default: '', trim: true, maxlength: 200 },
    department: { type: String, default: '', trim: true, maxlength: 200 },
    startYear: { type: String, default: '', trim: true, maxlength: 20 },
    graduationYear: { type: String, default: '', trim: true, maxlength: 20 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, default: '', trim: true, maxlength: 200 },
    companyName: { type: String, default: '', trim: true, maxlength: 200 },
    role: { type: String, default: '', trim: true, maxlength: 200 },
    jobRole: { type: String, default: '', trim: true, maxlength: 200 },
    employmentType: { type: String, default: 'Full-time', trim: true, maxlength: 60 },
    startDate: { type: String, default: '', trim: true, maxlength: 40 },
    endDate: { type: String, default: '', trim: true, maxlength: 40 },
    responsibilities: { type: String, default: '', trim: true, maxlength: 3000 },
    description: { type: String, default: '', trim: true, maxlength: 3000 },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    projectName: { type: String, required: true, trim: true, maxlength: 200 },
    name: { type: String, default: '', trim: true, maxlength: 200 },
    projectDescription: { type: String, default: '', trim: true, maxlength: 5000 },
    description: { type: String, default: '', trim: true, maxlength: 5000 },
    technologiesUsed: { type: [String], default: [] },
    projectImage: { type: String, default: '' },
    githubUrl: { type: String, default: '', trim: true, maxlength: 500 },
    liveDemoUrl: { type: String, default: '', trim: true, maxlength: 500 },
    projectCategory: { type: String, default: '', trim: true, maxlength: 100 },
  },
  { _id: true, timestamps: true }
);

const certificationSchema = new mongoose.Schema(
  {
    certificateName: { type: String, default: '', trim: true, maxlength: 200 },
    issuingOrganization: { type: String, default: '', trim: true, maxlength: 200 },
    issueDate: { type: String, default: '', trim: true, maxlength: 40 },
    credentialUrl: { type: String, default: '', trim: true, maxlength: 500 },
    achievementDescription: { type: String, default: '', trim: true, maxlength: 2000 },
    image: { type: String, default: '' },
  },
  { _id: true }
);

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true, maxlength: 200 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    date: { type: String, default: '', trim: true, maxlength: 40 },
  },
  { _id: true }
);

const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, default: 'My Portfolio', trim: true, maxlength: 150 },
    category: { type: String, enum: CATEGORIES, default: 'Software Developer' },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers and hyphens'],
    },
    professionalTitle: { type: String, default: '', trim: true, maxlength: 150 },
    personalInformation: {
      fullName: { type: String, default: '', trim: true, maxlength: 150 },
      professionalTitle: { type: String, default: '', trim: true, maxlength: 150 },
      profileImage: { type: String, default: '' },
      shortIntroduction: { type: String, default: '', trim: true, maxlength: 500 },
      professionalSummary: { type: String, default: '', trim: true, maxlength: 3000 },
      location: { type: String, default: '', trim: true, maxlength: 150 },
      email: { type: String, default: '', trim: true, maxlength: 200 },
      phone: { type: String, default: '', trim: true, maxlength: 40 },
      linkedin: { type: String, default: '', trim: true, maxlength: 500 },
      github: { type: String, default: '', trim: true, maxlength: 500 },
      website: { type: String, default: '', trim: true, maxlength: 500 },
    },
    summary: { type: String, default: '', trim: true, maxlength: 3000 },
    skills: { type: [skillSchema], default: [] },
    education: { type: [educationSchema], default: [] },
    experience: { type: [experienceSchema], default: [] },
    projects: { type: [projectSchema], default: [] },
    certifications: { type: [certificationSchema], default: [] },
    achievements: { type: [achievementSchema], default: [] },
    contactInformation: {
      professionalEmail: { type: String, default: '', trim: true, maxlength: 200 },
      linkedin: { type: String, default: '', trim: true, maxlength: 500 },
      github: { type: String, default: '', trim: true, maxlength: 500 },
      contactMessage: { type: String, default: '', trim: true, maxlength: 2000 },
      socialLinks: {
        twitter: { type: String, default: '' },
        instagram: { type: String, default: '' },
        dribbble: { type: String, default: '' },
        behance: { type: String, default: '' },
        medium: { type: String, default: '' },
        youtube: { type: String, default: '' },
      },
    },
    selectedTemplate: { type: String, default: 'modern-developer' },
    customization: {
      themeColor: { type: String, default: '#6558E8' },
      secondaryColor: { type: String, default: '#8B7CF6' },
      backgroundColor: { type: String, default: '#F7F7FC' },
      cardColor: { type: String, default: '#FFFFFF' },
      textColor: { type: String, default: '#202033' },
      mutedTextColor: { type: String, default: '#77778A' },
      fontFamily: { type: String, default: 'Inter' },
      fontSize: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' },
      typography: {
        headingWeight: { type: Number, default: 700 },
        lineHeight: { type: Number, default: 1.6 },
        letterSpacing: { type: Number, default: 0 },
      },
      sectionVisibility: {
        hero: { type: Boolean, default: true },
        about: { type: Boolean, default: true },
        skills: { type: Boolean, default: true },
        projects: { type: Boolean, default: true },
        education: { type: Boolean, default: true },
        experience: { type: Boolean, default: true },
        certifications: { type: Boolean, default: true },
        contact: { type: Boolean, default: true },
      },
      sectionOrder: {
        type: [String],
        default: ['hero', 'about', 'skills', 'projects', 'experience', 'education', 'certifications', 'contact'],
      },
      profileImage: { type: String, default: '' },
      layoutStyle: { type: String, enum: ['classic', 'cards', 'minimal', 'split'], default: 'classic' },
      heroStyle: { type: String, enum: ['centered', 'left', 'banner'], default: 'left' },
      socialLinks: {
        twitter: { type: String, default: '' },
        instagram: { type: String, default: '' },
        dribbble: { type: String, default: '' },
        behance: { type: String, default: '' },
        medium: { type: String, default: '' },
        youtube: { type: String, default: '' },
      },
    },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    publishedAt: { type: Date, default: null },
    views: { type: Number, default: 0 },
    lastStep: { type: Number, default: 0 },
    lastEditedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

portfolioSchema.index({ userId: 1, updatedAt: -1 });
portfolioSchema.index({ status: 1, updatedAt: -1 });
portfolioSchema.index({ category: 1 });

portfolioSchema.statics.CATEGORIES = CATEGORIES;
module.exports = mongoose.model('Portfolio', portfolioSchema);
