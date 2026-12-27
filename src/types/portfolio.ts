/**
 * Shared TypeScript types for all portfolio collections, forms, and UI state.
 */

export type AccentTheme = 'cyan' | 'violet' | 'magenta' | 'emerald';

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  platform: 'linkedin' | 'github' | 'twitter' | 'kaggle' | 'website' | 'other';
}

export interface ProfileData {
  name: string;
  initials: string;
  title: string;
  heroIntro: string;
  typewriterWords: string[];
  availabilityBadge: string;
  showAvailabilityBadge: boolean;
  aboutParagraphs: string[];
  careerObjective: string;
  location: string;
  email: string;
  phone: string;
  showPhone: boolean;
  linkedin: string;
  github: string;
  socialLinks: SocialLink[];
  photoUrl: string;
  photoPath: string;
  cvUrl: string;
  cvPath: string;
  cvFileName: string;
  cvFileSize: number;
  cvUpdatedAt: string;
  defaultAccent: AccentTheme;
  educationStartYear: number;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  name: string;
  level: number | null;
  iconKey: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  order: number;
  items: SkillItem[];
}

export interface ProjectItem {
  id: string;
  title: string;
  context: string;
  description: string;
  technologies: string[];
  liveUrl: string;
  githubUrl: string;
  presentationUrl: string;
  imageUrl: string;
  imagePath: string;
  featured: boolean;
  order: number;
}

export type AchievementType = 'Hackathon' | 'Competition' | 'Workshop' | 'Award' | 'Experience';

export interface AchievementItem {
  id: string;
  type: AchievementType;
  title: string;
  organization: string;
  date: string;
  description: string;
  badgeText: string;
  linkedProjectId: string;
  order: number;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
  fileUrl: string;
  filePath: string;
  fileType: 'image' | 'pdf' | '';
  fileName: string;
  order: number;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  startYear: number;
  endYear: number;
  focus: string;
  grade: string;
  marks: string;
  board: string;
  coreSubjects: string;
  highlights: string;
  gpa: string;
  order: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  startingPrice: string;
  iconKey: string;
  imageUrl: string;
  imagePath: string;
  order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface SectionVisibility {
  about: boolean;
  skills: boolean;
  projects: boolean;
  experience: boolean;
  certifications: boolean;
  education: boolean;
  resume: boolean;
  services: boolean;
  contact: boolean;
}

export interface SiteSettings {
  pageTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  defaultAccent: AccentTheme;
  sections: SectionVisibility;
}

export interface PortfolioData {
  profile: ProfileData;
  skills: SkillCategory[];
  projects: ProjectItem[];
  achievements: AchievementItem[];
  certifications: CertificationItem[];
  education: EducationItem[];
  services: ServiceItem[];
  settings: SiteSettings;
}

export interface PortfolioStats {
  liveProjects: number;
  hackathonsAndCompetitions: number;
  certificationsAndWorkshops: number;
  yearsOfStudy: number;
}
