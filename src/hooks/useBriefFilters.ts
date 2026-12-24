import { useMemo, useCallback } from 'react';
import type { Brief, CategoryId } from '../types';

export type SortOption = 'newest' | 'oldest' | 'trending' | 'category';
export type TimeRange = 'all' | '24h' | '7d' | '30d';

export interface BriefFilters {
  category: CategoryId;
  searchQuery: string;
  selectedTags: string[];
  sort: SortOption;
  timeRange: TimeRange;
  /** When true, hide briefs the user has already opened */
  unreadOnly?: boolean;
  /** Brief ids the user has already opened (used by unreadOnly) */
  readIds?: Set<string>;
}

const CATEGORY_MAP: Record<CategoryId, string> = {
  'all': '',
  'ai-models': 'AI & Models',
  'research-papers': 'Research Papers',
  'open-source-dev': 'Open-Source & Dev',
  'benchmarks': 'Benchmarks & Infra',
  'security': 'Security',
  'tech-news': 'Tech News',
  'developer-articles': 'Developer Articles',
};

const TIME_RANGE_MS: Record<Exclude<TimeRange, 'all'>, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

export function matchesSearch(brief: Brief, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase().trim();
  return (
    brief.title.toLowerCase().includes(q) ||
    brief.summary.toLowerCase().includes(q) ||
    brief.tags.some(t => t.toLowerCase().includes(q)) ||
    brief.category.toLowerCase().includes(q)
  );
}

export function withinTimeRange(brief: Brief, range: TimeRange, now = Date.now()): boolean {
  if (range === 'all') return true;
  const published = new Date(brief.publishedAt).getTime();
  return now - published <= TIME_RANGE_MS[range];
}

export function sortBriefs(briefs: Brief[], sort: SortOption): Brief[] {
  const sorted = [...briefs];
  switch (sort) {
    case 'newest':
      sorted.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      break;
    case 'oldest':
      sorted.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
      break;
    case 'trending':
      sorted.sort((a, b) => (b.trendingScore ?? 0) - (a.trendingScore ?? 0) ||
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      break;
    case 'category':
      sorted.sort((a, b) => a.category.localeCompare(b.category) ||
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      break;
  }
  return sorted;
}

/** Group briefs under date headers: Today / Yesterday / weekday, date */
export function groupByDate(briefs: Brief[]): Array<{ label: string; briefs: Brief[] }> {
  const groups: Array<{ label: string; briefs: Brief[] }> = [];
  const byDay = new Map<string, Brief[]>();

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 86400000;

  for (const brief of briefs) {
    const published = new Date(brief.publishedAt);
    const time = published.getTime();
    let label: string;
    if (time >= todayStart) {
      label = 'Today';
    } else if (time >= yesterdayStart) {
      label = 'Yesterday';
    } else {
      label = published.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
    const existing = byDay.get(label);
    if (existing) {
      existing.push(brief);
    } else {
      byDay.set(label, [brief]);
    }
  }

  // Preserve input order (already sorted) when building groups
  for (const [label, dayBriefs] of byDay) {
    groups.push({ label, briefs: dayBriefs });
  }
  return groups;
}

/** Score similarity by shared tags; returns top N related briefs */
export function findRelatedBriefs(target: Brief, all: Brief[], limit = 4): Brief[] {
  const targetTags = new Set(target.tags.map(t => t.toLowerCase()));
  return all
    .filter(b => b.id !== target.id)
    .map(b => {
      const shared = b.tags.filter(t => targetTags.has(t.toLowerCase())).length;
      const sameCategory = b.category === target.category ? 0.5 : 0;
      return { brief: b, score: shared + sameCategory };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score ||
      new Date(b.brief.publishedAt).getTime() - new Date(a.brief.publishedAt).getTime())
    .slice(0, limit)
    .map(({ brief }) => brief);
}

export function useBriefFilters(briefs: Brief[], filters: BriefFilters) {
  const filtered = useMemo(() => {
    let result = briefs;

    if (filters.category !== 'all') {
      const categoryName = CATEGORY_MAP[filters.category];
      result = result.filter(b => b.category === categoryName);
    }

    if (filters.timeRange !== 'all') {
      result = result.filter(b => withinTimeRange(b, filters.timeRange));
    }

    if (filters.unreadOnly && filters.readIds) {
      const readIds = filters.readIds;
      result = result.filter(b => !readIds.has(b.id));
    }

    if (filters.searchQuery.trim()) {
      result = result.filter(b => matchesSearch(b, filters.searchQuery));
    }

    if (filters.selectedTags.length > 0) {
      result = result.filter(b => filters.selectedTags.some(tag => b.tags.includes(tag)));
    }

    return sortBriefs(result, filters.sort);
  }, [briefs, filters]);

  const grouped = useMemo(() => {
    if (filters.sort !== 'newest') return null;
    return groupByDate(filtered);
  }, [filtered, filters.sort]);

  const getRelated = useCallback((brief: Brief) => findRelatedBriefs(brief, briefs), [briefs]);

  return { filtered, grouped, getRelated };
}
