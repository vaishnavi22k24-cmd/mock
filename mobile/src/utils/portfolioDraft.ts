import {
  AchievementItem,
  CertificationItem,
  ContactInformation,
  Customization,
  EducationItem,
  ExperienceItem,
  PersonalInformation,
  Portfolio,
  ProjectItem,
  SectionKey,
  Skill,
  User,
} from '../types';

export interface WizardFormState {
  title: string;
  category: string;
  selectedTemplate: string;
  templateName?: string;
  professionalTitle: string;
  summary: string;
  personalInformation: PersonalInformation;
  skills: Skill[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  contactInformation: ContactInformation;
  customization: Customization;
  lastStep: number;
}

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'hero',
  'about',
  'skills',
  'projects',
  'experience',
  'education',
  'certifications',
  'contact',
];

export const defaultCustomization = (templateKey = 'modern-developer'): Customization => {
  const visibility = {} as Record<SectionKey, boolean>;
  DEFAULT_SECTION_ORDER.forEach((k) => {
    visibility[k] = true;
  });
  const presets: Record<string, Partial<Customization>> = {
    'minimal-developer': { themeColor: '#18181B', secondaryColor: '#52525B', backgroundColor: '#FFFFFF', cardColor: '#FFFFFF', textColor: '#18181B', mutedTextColor: '#71717A', fontFamily: 'Inter', layoutStyle: 'minimal', heroStyle: 'left' },
    'dark-code-portfolio': { themeColor: '#22D3EE', secondaryColor: '#A78BFA', backgroundColor: '#0B1120', cardColor: '#111A2E', textColor: '#E2E8F0', mutedTextColor: '#94A3B8', fontFamily: 'JetBrains Mono', layoutStyle: 'cards', heroStyle: 'banner' },
    'professional-tech-portfolio': { themeColor: '#0F4C81', secondaryColor: '#0284C7', backgroundColor: '#F1F5F9', cardColor: '#FFFFFF', textColor: '#0F172A', mutedTextColor: '#475569', fontFamily: 'Roboto', layoutStyle: 'split', heroStyle: 'banner' },
    'creative-designer': { themeColor: '#F97316', secondaryColor: '#EC4899', backgroundColor: '#FFF7ED', cardColor: '#FFFFFF', textColor: '#1C1917', mutedTextColor: '#57534E', fontFamily: 'Playfair Display', layoutStyle: 'cards', heroStyle: 'centered' },
    'minimal-uiux-designer': { themeColor: '#0D9488', secondaryColor: '#115E59', backgroundColor: '#FAF9F6', cardColor: '#FFFFFF', textColor: '#1F2937', mutedTextColor: '#6B7280', fontFamily: 'Merriweather', layoutStyle: 'classic', heroStyle: 'centered' },
    'modern-creative-portfolio': { themeColor: '#9333EA', secondaryColor: '#DB2777', backgroundColor: '#FAF5FF', cardColor: '#FFFFFF', textColor: '#1E1B4B', mutedTextColor: '#4B5563', fontFamily: 'Poppins', layoutStyle: 'split', heroStyle: 'banner' },
    'visual-showcase-portfolio': { themeColor: '#E11D48', secondaryColor: '#F43F5E', backgroundColor: '#F8FAFC', cardColor: '#FFFFFF', textColor: '#0F172A', mutedTextColor: '#64748B', fontFamily: 'Poppins', layoutStyle: 'cards', heroStyle: 'left' },
  };

  const p = presets[templateKey] || {
    themeColor: '#6558E8',
    secondaryColor: '#8B7CF6',
    backgroundColor: '#F7F7FC',
    cardColor: '#FFFFFF',
    textColor: '#202033',
    mutedTextColor: '#77778A',
    fontFamily: 'Inter',
    layoutStyle: 'cards',
    heroStyle: 'left',
  };

  return {
    themeColor: p.themeColor!,
    secondaryColor: p.secondaryColor!,
    backgroundColor: p.backgroundColor!,
    cardColor: p.cardColor!,
    textColor: p.textColor!,
    mutedTextColor: p.mutedTextColor!,
    fontFamily: p.fontFamily || 'Inter',
    fontSize: 'medium',
    typography: { headingWeight: 700, lineHeight: 1.6, letterSpacing: 0 },
    sectionVisibility: visibility,
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    profileImage: '',
    layoutStyle: (p.layoutStyle || 'classic') as Customization['layoutStyle'],
    heroStyle: (p.heroStyle || 'left') as Customization['heroStyle'],
    socialLinks: { twitter: '', instagram: '', dribbble: '', behance: '', medium: '', youtube: '' },
  };
};

export function createEmptyWizardForm(user: User | null, templateKey?: string, templateName?: string): WizardFormState {
  const key = templateKey || 'modern-developer';
  return {
    title: '',
    category: 'Software Developer',
    selectedTemplate: key,
    templateName,
    professionalTitle: '',
    summary: '',
    personalInformation: {
      fullName: user?.name || '',
      professionalTitle: '',
      profileImage: user?.profileImage || '',
      shortIntroduction: '',
      professionalSummary: '',
      location: '',
      email: user?.email || '',
      phone: '',
      linkedin: '',
      github: '',
      website: '',
    },
    skills: [],
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    achievements: [],
    contactInformation: {
      professionalEmail: user?.email || '',
      linkedin: '',
      github: '',
      contactMessage: '',
      socialLinks: { twitter: '', instagram: '', dribbble: '', behance: '', medium: '', youtube: '' },
    },
    customization: defaultCustomization(key),
    lastStep: 0,
  };
}

export function portfolioToForm(p: Portfolio): WizardFormState {
  const pi = p.personalInformation || ({} as PersonalInformation);
  const base = defaultCustomization(p.selectedTemplate);
  const c = p.customization || ({} as Customization);
  return {
    title: p.title || '',
    category: p.category || 'Software Developer',
    selectedTemplate: p.selectedTemplate || 'modern-developer',
    professionalTitle: p.professionalTitle || pi.professionalTitle || '',
    summary: p.summary || pi.professionalSummary || '',
    personalInformation: {
      fullName: pi.fullName || '',
      professionalTitle: pi.professionalTitle || p.professionalTitle || '',
      profileImage: pi.profileImage || '',
      shortIntroduction: pi.shortIntroduction || '',
      professionalSummary: pi.professionalSummary || p.summary || '',
      location: pi.location || '',
      email: pi.email || '',
      phone: pi.phone || '',
      linkedin: pi.linkedin || '',
      github: pi.github || '',
      website: pi.website || '',
    },
    skills: (p.skills || []).map((s) => ({ name: s.name, category: s.category || 'General', proficiency: s.proficiency || 'Intermediate' })),
    education: (p.education || []).map((e) => ({ ...e })),
    experience: (p.experience || []).map((e) => ({ ...e, company: e.company || e.companyName || '', role: e.role || e.jobRole || '' })),
    projects: (p.projects || []).map((pr) => ({
      ...pr,
      projectName: pr.projectName || pr.name || '',
      projectDescription: pr.projectDescription || pr.description || '',
      technologiesUsed: Array.isArray(pr.technologiesUsed) ? pr.technologiesUsed : [],
    })),
    certifications: (p.certifications || []).map((ce) => ({ ...ce })),
    achievements: (p.achievements || []).map((a) => ({ ...a })),
    contactInformation: {
      professionalEmail: p.contactInformation?.professionalEmail || pi.email || '',
      linkedin: p.contactInformation?.linkedin || pi.linkedin || '',
      github: p.contactInformation?.github || pi.github || '',
      contactMessage: p.contactInformation?.contactMessage || '',
      socialLinks: { ...(p.contactInformation?.socialLinks || {}) },
    },
    customization: {
      ...base,
      ...c,
      typography: { ...base.typography, ...(c.typography || {}) },
      sectionVisibility: { ...base.sectionVisibility, ...(c.sectionVisibility || {}) },
      socialLinks: { ...base.socialLinks, ...(c.socialLinks || {}) },
    },
    lastStep: p.lastStep || 0,
  };
}

export function formToPortfolioPreview(form: WizardFormState): Portfolio {
  return {
    _id: 'preview-draft',
    title: form.title || 'My Portfolio',
    slug: 'preview-draft',
    status: 'draft',
    category: form.category,
    selectedTemplate: form.selectedTemplate,
    professionalTitle: form.professionalTitle || form.personalInformation.professionalTitle,
    summary: form.summary || form.personalInformation.professionalSummary,
    personalInformation: {
      ...form.personalInformation,
      professionalTitle: form.professionalTitle || form.personalInformation.professionalTitle,
      professionalSummary: form.summary || form.personalInformation.professionalSummary,
    },
    skills: form.skills,
    education: form.education,
    experience: form.experience,
    projects: form.projects,
    certifications: form.certifications,
    achievements: form.achievements,
    contactInformation: form.contactInformation,
    customization: form.customization,
  };
}

export function formToPayload(form: WizardFormState, stepOverride?: number): Record<string, unknown> {
  return {
    title: form.title || form.personalInformation.fullName || 'My Portfolio',
    category: form.category,
    selectedTemplate: form.selectedTemplate,
    professionalTitle: form.professionalTitle || form.personalInformation.professionalTitle,
    summary: form.summary || form.personalInformation.professionalSummary,
    personalInformation: {
      ...form.personalInformation,
      professionalTitle: form.professionalTitle || form.personalInformation.professionalTitle,
      professionalSummary: form.summary || form.personalInformation.professionalSummary,
    },
    skills: form.skills.filter((s) => s.name.trim()),
    education: form.education,
    experience: form.experience,
    projects: form.projects.map((pr) => ({
      ...pr,
      technologiesUsed: Array.isArray(pr.technologiesUsed) ? pr.technologiesUsed : String(pr.technologiesUsed || '').split(',').map((s) => s.trim()).filter(Boolean),
    })),
    certifications: form.certifications,
    achievements: form.achievements,
    contactInformation: form.contactInformation,
    customization: { ...form.customization, profileImage: form.customization.profileImage || '' },
    lastStep: stepOverride !== undefined ? stepOverride : form.lastStep,
  };
}

export function computeWizardCompletion(form: WizardFormState): number {
  const checks = [
    Boolean(form.category),
    Boolean(form.personalInformation.fullName.trim() && (form.personalInformation.email || form.contactInformation.professionalEmail)),
    Boolean(form.summary.trim() || form.personalInformation.shortIntroduction?.trim()),
    form.skills.length > 0,
    form.education.length > 0,
    form.experience.length > 0,
    form.projects.length > 0,
    form.certifications.length + form.achievements.length > 0,
    Boolean(form.contactInformation.contactMessage?.trim() || form.contactInformation.linkedin || form.contactInformation.github),
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}
