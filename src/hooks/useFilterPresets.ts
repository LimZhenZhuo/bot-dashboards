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
    id: 'default-all',
    name: 'All Articles',
    category: 'all',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'default-research',
    name: 'Research Papers',
    category: 'research-papers',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'default-opensource',
    name: 'Open Source',
    category: 'open-source-dev',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'default-tech-news',
    name: 'Tech News',
    category: 'tech-news',
    searchQuery: '',
    selectedTags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'default-dev-articles',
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
        const parsed = JSON.parse(stored) as FilterPreset[];
        // Merge: defaults always exist; stored custom presets are appended.
        // (Old default ids like 'all'/'research' are dropped.)
        const custom = parsed.filter(p => !DEFAULT_PRESETS.some(d => d.id === p.id || d.name === p.name));
        return [...DEFAULT_PRESETS, ...custom];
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

  return {
    presets,
    savePreset,
    updatePreset,
    deletePreset,
  };
}