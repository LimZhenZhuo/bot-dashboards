import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'live-dashboard-read-brief-ids';

function loadReadIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return new Set(JSON.parse(stored) as string[]);
  } catch {
    // Ignore parse errors
  }
  return new Set();
}

// Module-level store shared by every useReadBriefs instance so read state
// stays in sync across components (cards, filters, views) without a provider.
let currentRead: Set<string> = loadReadIds();
const listeners = new Set<() => void>();

function writeRead(next: Set<string>) {
  currentRead = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
  } catch {
    // Ignore storage errors
  }
  listeners.forEach(listener => listener());
}

// Keep tabs in sync
if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (event.key !== STORAGE_KEY) return;
    currentRead = loadReadIds();
    listeners.forEach(listener => listener());
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Set<string> {
  return currentRead;
}

/**
 * Tracks which briefs the user has opened. Opened briefs are marked read so
 * the digest can be triaged inbox-style with the "Unread only" filter.
 */
export function useReadBriefs() {
  const readIds = useSyncExternalStore(subscribe, getSnapshot);

  const markRead = useCallback((id: string) => {
    if (currentRead.has(id)) return;
    const next = new Set(currentRead);
    next.add(id);
    writeRead(next);
  }, []);

  const markManyRead = useCallback((ids: string[]) => {
    const next = new Set(currentRead);
    let changed = false;
    for (const id of ids) {
      if (!next.has(id)) {
        next.add(id);
        changed = true;
      }
    }
    if (changed) writeRead(next);
  }, []);

  const isRead = useCallback((id: string) => currentRead.has(id), []);

  const clearRead = useCallback(() => {
    writeRead(new Set());
  }, []);

  return { readIds, markRead, markManyRead, isRead, clearRead, readCount: readIds.size };
}
