import { useCallback, useSyncExternalStore } from 'react';
import type { Brief } from '../types';

const STORAGE_KEY = 'live-dashboard-bookmarks';

function readBookmarks(): Brief[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored) as Brief[];
  } catch {
    // Ignore parse errors
  }
  return [];
}

// Module-level store shared by every useBookmarks instance so bookmark state
// stays in sync across components (cards, header, bookmarks view) without a provider.
let currentBookmarks: Brief[] = readBookmarks();
const listeners = new Set<() => void>();

function writeBookmarks(next: Brief[]) {
  currentBookmarks = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  listeners.forEach(listener => listener());
}

// Keep tabs in sync
if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (event.key !== STORAGE_KEY) return;
    currentBookmarks = readBookmarks();
    listeners.forEach(listener => listener());
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Brief[] {
  return currentBookmarks;
}

export function useBookmarks() {
  const bookmarks = useSyncExternalStore(subscribe, getSnapshot);

  const addBookmark = useCallback((brief: Brief) => {
    if (currentBookmarks.some(b => b.id === brief.id)) return;
    writeBookmarks([brief, ...currentBookmarks]);
  }, []);

  const removeBookmark = useCallback((id: string) => {
    writeBookmarks(currentBookmarks.filter(b => b.id !== id));
  }, []);

  const toggleBookmark = useCallback((brief: Brief) => {
    const isBookmarked = currentBookmarks.some(b => b.id === brief.id);
    writeBookmarks(
      isBookmarked
        ? currentBookmarks.filter(b => b.id !== brief.id)
        : [brief, ...currentBookmarks]
    );
  }, []);

  const isBookmarked = useCallback((id: string) => {
    return currentBookmarks.some(b => b.id === id);
  }, []);

  const clearBookmarks = useCallback(() => {
    writeBookmarks([]);
  }, []);

  return {
    bookmarks,
    addBookmark,
    removeBookmark,
    toggleBookmark,
    isBookmarked,
    clearBookmarks,
    bookmarkCount: bookmarks.length,
  };
}