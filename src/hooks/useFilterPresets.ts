import { useState, useEffect, useCallback } from 'react';
import type { CategoryId } from '../types';

interface FilterPreset {
  id: string;
  name: string;
  category: CategoryId;
  searchQuery: string;
  selectedTags: string[];
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_PRESETS: FilterPreset[] = [
  {
    id: 'all',
    name: 'All Articles',
    category: 'all',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'research',
    name: 'Research Papers',
    category: 'research-papers',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'opensource',
    name: 'Open Source',
    category: 'open-source-dev',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tech-news',
    name: 'Tech News',
    category: 'tech-news',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'dev-articles',
    name: 'Dev Articles',
    category: 'developer-articles',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function useFilterPresets() {
  const [presets, setPresets] = useState<FilterPreset[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_PRESETS;
    try {
      const stored = localStorage.getItem('live-dashboard-filter-presets');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults to ensure all default presets exist
        const merged = [...DEFAULT_PRESETS];
        parsed.forEach((p: FilterPreset) => {
          if (!merged.some(m => m.id === p.id)) {
            merged.push(p);
          }
        });
        return merged;
      }
    } catch {
      // Ignore parse errors
    }
    return DEFAULT_PRESETS;
  });

  const STORAGE_KEY = 'live-dashboard-filter-presets';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
    } catch {
      // Ignore storage errors
    }
  }, [presets]);

  const savePreset = useCallback((preset: Omit<FilterPreset, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPreset: FilterPreset = {
      ...preset,
      id: `preset-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPresets(prev => [...prev, newPreset]);
    return newPreset;
  }, []);

  const updatePreset = useCallback((id: string, updates: Partial<FilterPreset>) => {
    setPresets(prev => prev.map(p => 
      p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
    ));
  }, []);

  const deletePreset = useCallback((id: string) => {
    // Don't allow deleting default presets
    if (DEFAULT_PRESETS.some(p => p.id === id)) return;
    setPresets(prev => prev.filter(p => p.id !== id));
  }, []);

  const getPreset = useCallback((id: string) => {
    return presets.find(p => p.id === id);
  }, [presets]);

  return {
    presets,
    savePreset,
    updatePreset,
    deletePreset,
    getPreset,
  };
}