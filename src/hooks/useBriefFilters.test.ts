import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  matchesSearch,
  withinTimeRange,
  sortBriefs,
  groupByDate,
  findRelatedBriefs,
  useBriefFilters,
} from './useBriefFilters';
import type { Brief } from '../types';

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600000).toISOString();

const briefs: Brief[] = [
  { id: '1', title: 'AI breakthrough', category: 'AI & Models', summary: 's', tags: ['ai', 'research'], sourceUrl: 'u1', publishedAt: hoursAgo(1), trendingScore: 10 },
  { id: '2', title: 'Kernel flaw', category: 'Tech News', summary: 's', tags: ['security', 'linux'], sourceUrl: 'u2', publishedAt: hoursAgo(5), trendingScore: 50 },
  { id: '3', title: 'New paper on transformers', category: 'Research Papers', summary: 's', tags: ['ai', 'paper'], sourceUrl: 'u3', publishedAt: hoursAgo(50), trendingScore: 5 },
  { id: '4', title: 'Old release', category: 'Open-Source & Dev', summary: 's', tags: ['github'], sourceUrl: 'u4', publishedAt: hoursAgo(600), trendingScore: 1 },
];

describe('matchesSearch', () => {
  it('matches title case-insensitively', () => {
    expect(matchesSearch(briefs[0], 'BREAKTHROUGH')).toBe(true);
  });
  it('matches tags and category', () => {
    expect(matchesSearch(briefs[1], 'security')).toBe(true);
    expect(matchesSearch(briefs[2], 'research papers')).toBe(true);
  });
  it('empty query matches everything', () => {
    expect(matchesSearch(briefs[0], '  ')).toBe(true);
  });
  it('non-matching query returns false', () => {
    expect(matchesSearch(briefs[0], 'quantum blockchain')).toBe(false);
  });
});

describe('withinTimeRange', () => {
  it('24h includes recent briefs only', () => {
    expect(withinTimeRange(briefs[0], '24h', now)).toBe(true);
    expect(withinTimeRange(briefs[2], '24h', now)).toBe(false);
  });
  it('7d includes up to a week', () => {
    expect(withinTimeRange(briefs[2], '7d', now)).toBe(true);
    expect(withinTimeRange(briefs[3], '7d', now)).toBe(false);
  });
  it('30d includes up to a month', () => {
    expect(withinTimeRange(briefs[3], '30d', now)).toBe(true);
  });
  it('all includes everything', () => {
    expect(withinTimeRange(briefs[3], 'all', now)).toBe(true);
  });
});

describe('sortBriefs', () => {
  it('newest first', () => {
    const sorted = sortBriefs(briefs, 'newest');
    expect(sorted[0].id).toBe('1');
    expect(sorted[3].id).toBe('4');
  });
  it('oldest first', () => {
    const sorted = sortBriefs(briefs, 'oldest');
    expect(sorted[0].id).toBe('4');
  });
  it('trending by score descending', () => {
    const sorted = sortBriefs(briefs, 'trending');
    expect(sorted[0].id).toBe('2');
    expect(sorted[1].id).toBe('1');
  });
  it('category alphabetical with newest tiebreak', () => {
    const sorted = sortBriefs(briefs, 'category');
    expect(sorted[0].category).toBe('AI & Models');
  });
  it('does not mutate the input array', () => {
    const input = [...briefs];
    sortBriefs(input, 'trending');
    expect(input[0].id).toBe('1');
  });
});

describe('groupByDate', () => {
  it('groups Today and Yesterday', () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).toISOString();
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12).toISOString();
    const groups = groupByDate([
      { ...briefs[0], publishedAt: today },
      { ...briefs[1], publishedAt: yesterday },
    ]);
    const labels = groups.map(g => g.label);
    expect(labels).toContain('Today');
    expect(labels).toContain('Yesterday');
  });
  it('older briefs get a formatted date label', () => {
    const groups = groupByDate([briefs[3]]);
    expect(groups[0].label).not.toBe('Today');
    expect(groups[0].label).not.toBe('Yesterday');
  });
});

describe('findRelatedBriefs', () => {
  it('finds briefs sharing tags, best match first', () => {
    const related = findRelatedBriefs(briefs[0], briefs);
    expect(related.length).toBeGreaterThan(0);
    expect(related[0].id).toBe('3'); // shares 'ai' tag
  });
  it('excludes the target brief', () => {
    const related = findRelatedBriefs(briefs[0], briefs);
    expect(related.some(b => b.id === '1')).toBe(false);
  });
  it('returns empty when nothing overlaps', () => {
    const lone: Brief = { id: 'x', title: 't', category: 'Security', summary: 's', tags: ['unique'], sourceUrl: 'u', publishedAt: hoursAgo(1) };
    expect(findRelatedBriefs(lone, briefs)).toEqual([]);
  });
  it('respects the limit', () => {
    const related = findRelatedBriefs(briefs[0], briefs, 1);
    expect(related.length).toBeLessThanOrEqual(1);
  });
});

describe('useBriefFilters unreadOnly', () => {
  const baseFilters = {
    category: 'all' as const,
    searchQuery: '',
    selectedTags: [],
    sort: 'newest' as const,
    timeRange: 'all' as const,
  };

  it('shows everything when unreadOnly is off', () => {
    const { result } = renderHook(() =>
      useBriefFilters(briefs, { ...baseFilters, unreadOnly: false, readIds: new Set(['1']) })
    );
    expect(result.current.filtered).toHaveLength(4);
  });

  it('hides read briefs when unreadOnly is on', () => {
    const { result } = renderHook(() =>
      useBriefFilters(briefs, { ...baseFilters, unreadOnly: true, readIds: new Set(['1', '3']) })
    );
    expect(result.current.filtered.map(b => b.id)).toEqual(['2', '4']);
  });

  it('unreadOnly without readIds shows everything', () => {
    const { result } = renderHook(() =>
      useBriefFilters(briefs, { ...baseFilters, unreadOnly: true })
    );
    expect(result.current.filtered).toHaveLength(4);
  });

  it('combines with search and category filters', () => {
    const { result } = renderHook(() =>
      useBriefFilters(briefs, {
        ...baseFilters,
        unreadOnly: true,
        readIds: new Set(['2']),
        searchQuery: 'kernel',
      })
    );
    expect(result.current.filtered).toEqual([]);
  });
});
