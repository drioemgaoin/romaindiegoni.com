export interface PortfolioContent {
  hero: {
    name: string;
    headline: string;
    subheadline: string;
    photoUrl: string | null;
  };
  about: {
    paragraphs: string[];
  };
  experience: Array<{
    company: string;
    title: string;
    startDate: string;
    endDate: string | null;
    bullets: string[];
    techTags: string[];
    location?: string;
  }>;
  numbers: Array<{
    value: string;
    label: string;
  }>;
  services: Array<{
    title: string;
    description: string;
    highlights: string[];
    availability: 'open' | 'limited' | 'closed' | 'auto';
  }>;
  featuredWork: Array<{
    name: string;
    description: string;
    techStack: string[];
    url?: string;
    source: 'linkedin' | 'manual' | 'github';
  }>;
  contact: Array<{
    platform: string;
    url: string;
    label: string;
  }>;
  skills: Record<string, string[]>;
  education: Array<{
    degree: string;
    institution: string;
    location: string;
    startDate: string | null;
    endDate: string | null;
  }>;
  meta: {
    title: string;
    description: string;
    lastUpdated: string;
  };
}
