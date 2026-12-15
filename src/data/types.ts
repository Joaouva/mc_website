export interface GeneralInfo {
  name: string;
  title: string;
  description: string;
  studioName: string;
  logoUrl: string;
  profileImage: string;
  bio: string[];
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  instagram: string;
  linkedin: string;
}

export interface Project {
  isDraft?: boolean;
  slug: string;
  title: string;
  category: string;
  year: string;
  location: string;
  description: string;
  tags: string[];
  images: string[];
}

export interface TeamMember {
  slug: string;
  name: string;
  role: string;
  photo: string;
  bio: string;
  active: boolean;
}

export interface PortfolioData {
  projectsPageTitle: string;
  general: GeneralInfo;
  contact: ContactInfo;
  projects: Project[];
  team: TeamMember[];
  home: { heroImage: string; heroKicker: string; heroTitle: string; heroLink: string; introCaption: string; statementKicker: string; statementTitle: string; statementLink: string; projectsTitle: string; projectsLink: string; selectedProjectSlugs: string[] };
  curriculum: Array<{ title: string; period: string; description: string }>;
  footer: { monogram: string; projectsLabel: string; aboutLabel: string; contactLabel: string; location: string; rights: string };
  navigation: { projects: string; about: string; team: string; contact: string };
}
export type ProjectCategory = 'residential' | 'interior' | 'urban';
export const CATEGORY_LABELS: Record<string, string> = {
  residential: 'residential',
  interior: 'interior | ephemeral | design',
  urban: 'urban | public'
};
