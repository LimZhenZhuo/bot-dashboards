import { useState, useEffect, useCallback } from 'react';
import type { DashboardData, Brief, CategoryId } from '../types';

const FALLBACK_DATA: DashboardData = {
  meta: {
    version: '1.0',
    lastUpdated: new Date().toISOString(),
    source: 'Built-in Sample Data',
    schemaVersion: '1.0',
  },
  stats: {
    totalBriefs: 0,
    researchPapers: 0,
    openSourceReleases: 0,
    actionableTools: 0,
  },
  featured: {
    id: 'fallback',
    title: 'Welcome to Live Dashboards',
    category: 'System',
    summary: 'Configure your data.json to see live tech/research briefs. The dashboard will automatically fetch ./data.json on load.',
    whyItMatters: 'Push your first data.json commit to GitHub Pages to activate live updates.',
    tags: ['welcome', 'setup'],
    sourceUrl: '#',
    publishedAt: new Date().toISOString(),
  },
  briefs: [],
  categories: [
    { id: 'all', label: 'All', count: 0 },
    { id: 'ai-models', label: 'AI & Models', count: 0 },
    { id: 'research-papers', label: 'Research Papers', count: 0 },
    { id: 'open-source', label: 'Open-Source & Dev', count: 0 },
    { id: 'benchmarks', label: 'Benchmarks & Infra', count: 0 },
  ],
};

export function useDashboardData() {
  const [data, setData] = useState<DashboardData>(FALLBACK_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('./data.json', {
        cache: 'no-cache',
        headers: { 'Accept': 'application/json' },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const jsonData = await response.json();
      
      // Validate required fields
      if (!jsonData.meta || !jsonData.stats || !jsonData.featured || !jsonData.briefs) {
        throw new Error('Invalid data.json structure');
      }
      
      setData(jsonData);
      setLastFetch(new Date());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load data';
      setError(message);
      console.error('Dashboard data fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    
    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const refresh = useCallback(() => {
    fetchData();
  }, [fetchData]);

  // Computed values
  const filteredBriefs = (category: CategoryId, searchQuery: string, selectedTags: string[]): Brief[] => {
    let briefs = data.briefs;
    
    if (category !== 'all') {
      const categoryMap: Record<CategoryId, string> = {
        'all': '',
        'ai-models': 'AI & Models',
        'research-papers': 'Research Papers',
        'open-source-dev': 'Open-Source & Dev',
        'benchmarks': 'Benchmarks & Infra',
        'security': 'Security',
        'tech-news': 'Tech News',
        'developer-articles': 'Developer Articles',
      };
      briefs = briefs.filter(b => b.category === categoryMap[category]);
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      briefs = briefs.filter(b => 
        b.title.toLowerCase().includes(query) ||
        b.summary.toLowerCase().includes(query) ||
        b.tags.some(t => t.toLowerCase().includes(query)) ||
        b.category.toLowerCase().includes(query)
      );
    }
    
    if (selectedTags.length > 0) {
      briefs = briefs.filter(b => 
        selectedTags.some(tag => b.tags.includes(tag))
      );
    }
    
    return briefs;
  };

  const allTags = [...new Set(data.briefs.flatMap(b => b.tags))].sort();

  return {
    data,
    loading,
    error,
    lastFetch,
    refresh,
    filteredBriefs,
    allTags,
    isUsingFallback: data.meta.source === 'Built-in Sample Data',
  };
}