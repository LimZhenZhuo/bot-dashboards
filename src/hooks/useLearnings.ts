import { useState, useCallback } from 'react';

export interface Learning {
  id: string;
  text: string;
  createdAt: string;
}

const STORAGE_KEY = 'live-dashboard-learnings';

function read(): Learning[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore parse errors
  }
  return [];
}

function write(learnings: Learning[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(learnings));
  } catch {
    // Ignore storage errors
  }
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Achievements tracker: things the user has learned, persisted to localStorage.
 * Newest entries are kept first.
 */
export function useLearnings() {
  const [learnings, setLearnings] = useState<Learning[]>(() => read());

  const addLearning = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setLearnings(prev => {
      const updated = [{ id: makeId(), text: trimmed, createdAt: new Date().toISOString() }, ...prev];
      write(updated);
      return updated;
    });
  }, []);

  const removeLearning = useCallback((id: string) => {
    setLearnings(prev => {
      const updated = prev.filter(l => l.id !== id);
      write(updated);
      return updated;
    });
  }, []);

  return { learnings, addLearning, removeLearning };
}
