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
  topTools?: TopTool[];
  /** Bot-generated daily AI trending news summary (one per day) */
  dailySummary?: DailySummary;
  /** AI usage news per industry field (digest section) */
  fieldNews?: FieldNewsItem[];
  /** Latest prompt-skill resources for the vibe coding guide */
  promptResources?: PromptResource[];
}

export interface DailySummaryItem {
  /** One-line headline of the news item */
  headline: string;
  /** 1–3 sentence summary of why it matters */
  summary: string;
  /** Source article link shown under the summary */
  url: string;
  /** Where the item came from, e.g. "Hacker News" */
  source: string;
}

export interface DailySummary {
  /** YYYY-MM-DD date this summary covers */
  date: string;
  /** Human-readable title, e.g. "AI Trending News — Dec 23, 2026" */
  title: string;
  items: DailySummaryItem[];
}

/** One AI-usage story for a specific industry field (digest section). */
export interface FieldNewsItem {
  /** Field id, e.g. "healthcare" */
  field: string;
  /** Human-readable field label, e.g. "Healthcare & Medicine" */
  label: string;
  headline: string;
  summary: string;
  url: string;
  source: string;
  publishedAt: string;
}

export interface PromptResource {
  id: string;
  name: string;
  description: string;
  url: string;
  stars: number;
  pushedAt: string;
}

export interface TopTool {
  id: string;
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  topics: string[];
  /** Kind of tool: 'MCP Server' | 'Agent Skill' | 'Agent Tooling' */
  category: string;
  pushedAt: string;
  owner: {
    name: string;
    avatarUrl: string;
  };
}

export type CategoryId = 'all' | 'ai-models' | 'research-papers' | 'open-source-dev' | 'benchmarks' | 'security' | 'tech-news' | 'developer-articles';

export type MainView = 'personal' | 'digest' | 'bookmarks' | 'analytics' | 'archive' | 'top-tools' | 'skill-finder' | 'vibe-guide';

export interface FilterState {
  category: CategoryId;
  searchQuery: string;
  selectedTags: string[];
}