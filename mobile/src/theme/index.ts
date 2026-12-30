export const COLORS = {
  primary: '#6558E8',
  primaryDark: '#4E41D1',
  primaryLight: '#EFEDFF',
  secondary: '#8B7CF6',
  secondaryLight: '#F1EFFF',
  background: '#F7F7FC',
  card: '#FFFFFF',
  text: '#202033',
  textSecondary: '#77778A',
  muted: '#9C9CAE',
  success: '#22A06B',
  successLight: '#E5F6EE',
  danger: '#E5484D',
  dangerLight: '#FDEBEB',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  border: '#E8E7F3',
  borderLight: '#F0EFF8',
  overlay: 'rgba(23, 23, 43, 0.48)',
  white: '#FFFFFF',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const SHADOWS = {
  card: {
    shadowColor: '#202033',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  floating: {
    shadowColor: '#6558E8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 8,
  },
} as const;

export const CATEGORIES = [
  'Software Developer',
  'Web Developer',
  'Mobile App Developer',
  'UI/UX Designer',
  'Graphic Designer',
  'Product Designer',
  'Freelancer',
  'Other',
] as const;

export const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Mobile', 'Database', 'DevOps', 'Cloud', 'Design', 'Languages', 'Tools', 'Soft Skills', 'General'];

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'] as const;

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Internship', 'Freelance', 'Contract', 'Self-employed'] as const;

export const PROJECT_CATEGORIES = ['Web Application', 'Mobile App', 'UI/UX Case Study', 'E-commerce', 'AI / ML', 'SaaS Product', 'Academic', 'Personal', 'Open Source', 'Freelance', 'Branding'];

export const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero / Header',
  about: 'About Me',
  skills: 'Skills & Expertise',
  projects: 'Projects',
  experience: 'Work Experience',
  education: 'Education',
  certifications: 'Certifications & Achievements',
  contact: 'Contact & Social Links',
};

export const FONT_FAMILIES = ['Inter', 'Poppins', 'Merriweather', 'Playfair Display', 'JetBrains Mono', 'Roboto'] as const;

export const COLOR_PRESETS: Record<string, { label: string; colors: Partial<{ themeColor: string; secondaryColor: string; backgroundColor: string; cardColor: string; textColor: string; mutedTextColor: string }> }> = {
  indigo: { label: 'Indigo Studio', colors: { themeColor: '#6558E8', secondaryColor: '#8B7CF6', backgroundColor: '#F7F7FC', cardColor: '#FFFFFF', textColor: '#202033', mutedTextColor: '#77778A' } },
  ocean: { label: 'Ocean Blue', colors: { themeColor: '#0284C7', secondaryColor: '#38BDF8', backgroundColor: '#F0F9FF', cardColor: '#FFFFFF', textColor: '#0C4A6E', mutedTextColor: '#64748B' } },
  forest: { label: 'Emerald Forest', colors: { themeColor: '#059669', secondaryColor: '#34D399', backgroundColor: '#F0FDF4', cardColor: '#FFFFFF', textColor: '#064E3B', mutedTextColor: '#6B7280' } },
  sunset: { label: 'Warm Sunset', colors: { themeColor: '#EA580C', secondaryColor: '#FB923C', backgroundColor: '#FFF7ED', cardColor: '#FFFFFF', textColor: '#431407', mutedTextColor: '#78716C' } },
  rose: { label: 'Crimson Rose', colors: { themeColor: '#E11D48', secondaryColor: '#FB7185', backgroundColor: '#FFF1F2', cardColor: '#FFFFFF', textColor: '#4C0519', mutedTextColor: '#71717A' } },
  dark: { label: 'Midnight Dark', colors: { themeColor: '#A78BFA', secondaryColor: '#C4B5FD', backgroundColor: '#0F172A', cardColor: '#1E293B', textColor: '#F8FAFC', mutedTextColor: '#94A3B8' } },
};
