export type ProjectCategory = 'eBay' | 'AI E-Commerce' | 'SEO';

export interface ProjectOutcome {
  label: string;
  value: string;
  context: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  client: string;
  role: string;
  duration: string;
  problem: string;
  tools: string;
  result: string;
  summary: string;
  solution: string;
  deliverables: string[];
  outcomes: ProjectOutcome[];
  imageUrl?: string;
  imageAlt: string;
  visualVariant?: 'blueprint' | 'cobalt-grid' | 'monograph';
  featuredWide?: boolean;
  liveUrl: string;
  liveLinkLabel: string;
}

export interface MetricItem {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface PrincipleItem {
  number: string;
  title: string;
  description: string;
}

export interface CapabilityItem {
  number: string;
  title: string;
  description: string;
  tools: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  companyUrl?: string;
  location: string;
  summary: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  program: string;
  period: string;
  status: string;
  detail: string;
}

export interface SocialLinks {
  linkedin: string;
  facebook: string;
}

export interface ProfileData {
  name: string;
  role: string;
  location: string;
  availability: string;
  heroHeadline: string;
  heroImageUrl: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  email: string;
  phone: string;
  companyName?: string;
  companyUrl?: string;
  socials: SocialLinks;
  metrics: MetricItem[];
  principles: PrincipleItem[];
  capabilities: CapabilityItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  submittedAt: string;
}
