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
  meta: {
    title: string;
    description: string;
    lastUpdated: string;
  };
}
