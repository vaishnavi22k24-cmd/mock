export interface User {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  bio?: string;
  onboardingCompleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type PortfolioStatus = 'draft' | 'published';
export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface Skill {
  name: string;
  category?: string;
  proficiency?: ProficiencyLevel | string;
}

export interface EducationItem {
  _id?: string;
  institution: string;
  degree: string;
  department?: string;
  startYear?: string;
  graduationYear?: string;
  description?: string;
}

export interface ExperienceItem {
  _id?: string;
  company: string;
  companyName?: string;
  role: string;
  jobRole?: string;
  employmentType?: string;
  startDate?: string;
  endDate?: string;
  responsibilities?: string;
  description?: string;
}

export interface ProjectItem {
  _id?: string;
  projectName: string;
  name?: string;
  projectDescription: string;
  description?: string;
  technologiesUsed: string[];
  projectImage?: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  projectCategory?: string;
}

export interface CertificationItem {
  _id?: string;
  certificateName: string;
  issuingOrganization?: string;
  issueDate?: string;
  credentialUrl?: string;
  achievementDescription?: string;
  image?: string;
}

export interface AchievementItem {
  _id?: string;
  title: string;
  description?: string;
  date?: string;
}

export interface PersonalInformation {
  fullName: string;
  professionalTitle?: string;
  profileImage?: string;
  shortIntroduction?: string;
  professionalSummary?: string;
  location?: string;
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface SocialLinks {
  twitter?: string;
  instagram?: string;
  dribbble?: string;
  behance?: string;
  medium?: string;
  youtube?: string;
  [key: string]: string | undefined;
}

export interface ContactInformation {
  professionalEmail?: string;
  linkedin?: string;
  github?: string;
  contactMessage?: string;
  socialLinks?: SocialLinks;
}

export type SectionKey = 'hero' | 'about' | 'skills' | 'projects' | 'experience' | 'education' | 'certifications' | 'contact';

export interface Customization {
  themeColor: string;
  secondaryColor: string;
  backgroundColor: string;
  cardColor: string;
  textColor: string;
  mutedTextColor: string;
  fontFamily: string;
  fontSize: 'small' | 'medium' | 'large';
  typography: {
    headingWeight: number;
    lineHeight: number;
    letterSpacing: number;
  };
  sectionVisibility: Record<SectionKey, boolean>;
  sectionOrder: SectionKey[];
  profileImage?: string;
  layoutStyle: 'classic' | 'cards' | 'minimal' | 'split';
  heroStyle: 'centered' | 'left' | 'banner';
  socialLinks: SocialLinks;
}

export interface Portfolio {
  _id: string;
  userId?: string;
  title: string;
  slug: string;
  status: PortfolioStatus;
  category: string;
  selectedTemplate: string;
  professionalTitle?: string;
  summary?: string;
  personalInformation: PersonalInformation;
  skills: Skill[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  contactInformation: ContactInformation;
  customization: Customization;
  lastStep?: number;
  views?: number;
  publicUrl?: string;
  publishedAt?: string | null;
  lastEditedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TemplateItem {
  _id: string;
  name: string;
  category: string;
  supportedCategories?: string[];
  description?: string;
  thumbnail: string;
  templateKey: string;
  previewUrl?: string;
  isActive?: boolean;
}

export interface PortfolioStats {
  total: number;
  published: number;
  drafts: number;
  views: number;
}

export interface ProfileCompletion {
  percentage: number;
  completed: number;
  total: number;
  checks: { label: string; done: boolean }[];
}

export interface DailyView {
  date: string;
  views: number;
  _id?: string;
}

export interface PortfolioAnalytics {
  views: number;
  uniqueVisitors: number;
  lastViewedAt?: string | null;
  dailyViews?: DailyView[];
  status?: PortfolioStatus;
  slug?: string;
  publicUrl?: string;
}

export interface AIResult {
  content: string;
  suggestion?: string;
  fallback?: boolean;
  source?: string;
  notice?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasMore: boolean;
}

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: { screen?: keyof AuthStackParamList; params?: object } | undefined;
  MainTabs: { screen?: keyof MainTabParamList; params?: object } | undefined;
  TemplatePreview: { templateKey: string; templateName?: string };
  PortfolioWizard: { portfolioId?: string; templateKey?: string; templateName?: string } | undefined;
  Customization: { portfolioId: string; portfolio?: Portfolio };
  PortfolioDetail: { portfolioId: string };
  LivePreview: { portfolio?: Portfolio; portfolioId?: string; templateKey?: string; isDraftPreview?: boolean };
  PublicPortfolioViewer: { url: string; title?: string };
  EditProfile: undefined;
  ChangePassword: undefined;
  Analytics: { portfolioId: string; portfolioTitle?: string };
  ServerSettings: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token?: string; email?: string } | undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Templates: { categoryFilter?: string } | undefined;
  MyPortfolios: { statusFilter?: 'all' | 'published' | 'draft' } | undefined;
  Profile: undefined;
};
