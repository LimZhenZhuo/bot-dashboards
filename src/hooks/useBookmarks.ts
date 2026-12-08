import { useState, useCallback } from 'react';
import type { Brief } from '../types';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Brief[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem('live-dashboard-bookmarks');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // Ignore parse errors
    }
    return [];
  });

  const addBookmark = useCallback((brief: Brief) => {
    setBookmarks(prev => {
      if (prev.some(b => b.id === brief.id)) return prev;
      const updated = [brief, ...prev];
      try {
        localStorage.setItem('live-dashboard-bookmarks', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const removeBookmark = useCallback((id: string) => {
    setBookmarks(prev => {
      const updated = prev.filter(b => b.id !== id);
      try {
        localStorage.setItem('live-dashboard-bookmarks', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const toggleBookmark = useCallback((brief: Brief) => {
    setBookmarks(prev => {
      const isBookmarked = prev.some(b => b.id === brief.id);
      let updated;
      if (isBookmarked) {
        updated = prev.filter(b => b.id !== brief.id);
      } else {
        updated = [brief, ...prev];
      }
      try {
        localStorage.setItem('live-dashboard-bookmarks', JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const isBookmarked = useCallback((_id: string) => {
    // This will be overridden by the component with the current bookmarks list
    return false;
  }, []);

  const clearBookmarks = useCallback(() => {
    try {
      localStorage.removeItem('live-dashboard-bookmarks');
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    bookmarks,
    addBookmark,
    removeBookmark,
    toggleBookmark,
    isBookmarked,
    clearBookmarks,
    bookmarkCount: 0, // Will be calculated in component
  };
}