export interface Brief {
  id: string;
  title: string;
  category: string;
  summary: string;
  tags: string[];
  sourceUrl: string;
  publishedAt: string;
  isTrending?: boolean;
  trendingScore?: number;
}

export interface FeaturedBrief extends Brief {
  whyItMatters: string;
}

export interface Category {
  id: string;
  label: string;
  count: number;
}

export interface Stats {
  totalBriefs: number;
  researchPapers: number;
  openSourceReleases: number;
  actionableTools: number;
}

export interface Meta {
  version: string;
  lastUpdated: string;
  source: string;
  schemaVersion: string;
}

export interface DashboardData {
  meta: Meta;
  stats: Stats;
  featured: FeaturedBrief;
  briefs: Brief[];
  categories: Category[];
}

export type CategoryId = 'all' | 'ai-models' | 'research-papers' | 'open-source-dev' | 'benchmarks' | 'security' | 'tech-news' | 'developer-articles';

export interface FilterState {
  category: CategoryId;
  searchQuery: string;
  selectedTags: string[];
}