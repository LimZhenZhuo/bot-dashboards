import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useDashboardData } from './useDashboardData';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('useDashboardData', () => {
  const mockData = {
    meta: {
      version: '1.0',
      lastUpdated: '2026-12-07T10:30:00Z',
      source: 'Test Source',
      schemaVersion: '1.0',
    },
    stats: {
      totalBriefs: 5,
      researchPapers: 2,
      openSourceReleases: 2,
      actionableTools: 1,
    },
    featured: {
      id: 'feat-1',
      title: 'Featured Article',
      category: 'AI & Models',
      summary: 'Featured summary',
      whyItMatters: 'Why it matters',
      tags: ['ai', 'featured'],
      sourceUrl: 'https://example.com/featured',
      publishedAt: '2026-12-07T08:00:00Z',
    },
    briefs: [
      {
        id: 'brief-1',
        title: 'Brief 1',
        category: 'AI & Models',
        summary: 'Summary 1',
        tags: ['ai', 'tech'],
        sourceUrl: 'https://example.com/1',
        publishedAt: '2026-12-06T14:00:00Z',
      },
      {
        id: 'brief-2',
        title: 'Brief 2',
        category: 'Research Papers',
        summary: 'Summary 2',
        tags: ['research', 'paper'],
        sourceUrl: 'https://example.com/2',
        publishedAt: '2026-12-06T10:00:00Z',
      },
    ],
    categories: [
      { id: 'all', label: 'All', count: 2 },
      { id: 'ai-models', label: 'AI & Models', count: 1 },
      { id: 'research-papers', label: 'Research Papers', count: 1 },
      { id: 'open-source', label: 'Open-Source & Dev', count: 0 },
      { id: 'benchmarks', label: 'Benchmarks & Infra', count: 0 },
    ],
  };

  beforeEach(() => {
    vi.useFakeTimers();
    mockFetch.mockReset();
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockData,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('fetches data on mount', async () => {
    const { result } = renderHook(() => useDashboardData());
    
    expect(result.current.loading).toBe(true);
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(mockFetch).toHaveBeenCalledWith('./data.json', {
      cache: 'no-cache',
      headers: { Accept: 'application/json' },
    });
  });

  it('filters briefs by category', async () => {
    const { result } = renderHook(() => useDashboardData());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    const aiBriefs = result.current.filteredBriefs('ai-models', '', []);
    expect(aiBriefs).toHaveLength(1);
    expect(aiBriefs[0].category).toBe('AI & Models');
  });

  it('filters briefs by search query', async () => {
    const { result } = renderHook(() => useDashboardData());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    const searchResults = result.current.filteredBriefs('all', 'Brief 1', []);
    expect(searchResults).toHaveLength(1);
    expect(searchResults[0].title).toBe('Brief 1');
  });

  it('filters briefs by tags', async () => {
    const { result } = renderHook(() => useDashboardData());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    const taggedBriefs = result.current.filteredBriefs('all', '', ['ai']);
    expect(taggedBriefs).toHaveLength(1);
    expect(taggedBriefs[0].tags).toContain('ai');
  });

  it('returns all tags', async () => {
    const { result } = renderHook(() => useDashboardData());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.allTags).toContain('ai');
    expect(result.current.allTags).toContain('tech');
    expect(result.current.allTags).toContain('research');
    expect(result.current.allTags).toContain('paper');
  });

  it('handles fetch error', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));
    
    const { result } = renderHook(() => useDashboardData());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.error).toBe('Network error');
    expect(result.current.data.meta.source).toBe('Built-in Sample Data');
  });

  it('handles invalid JSON structure', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ invalid: 'structure' }),
    });
    
    const { result } = renderHook(() => useDashboardData());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    expect(result.current.error).toBeTruthy();
  });

  it('refresh function works', async () => {
    const { result } = renderHook(() => useDashboardData());
    
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    
    const initialFetchCount = mockFetch.mock.calls.length;
    
    act(() => {
      result.current.refresh();
    });
    
    await waitFor(() => {
      expect(mockFetch.mock.calls.length).toBeGreaterThan(initialFetchCount);
    });
  });
});