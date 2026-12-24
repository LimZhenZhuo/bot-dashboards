import { useState, useCallback } from 'react';
import { todayStr, makeId } from './useLocalStorageState';

export interface Goal {
  id: string;
  text: string;
  done: boolean;
}

interface GoalsData {
  /** YYYY-MM-DD the current goal list belongs to */
  date: string;
  goals: Goal[];
  /** Consecutive days where every goal was completed */
  streak: number;
}

const STORAGE_KEY = 'live-dashboard-goals';

function read(): GoalsData {
  const today = todayStr();
  const fallback: GoalsData = { date: today, goals: [], streak: 0 };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const stored = JSON.parse(raw) as GoalsData;
    if (stored.date === today) return stored;
    // Day rollover: completing every goal extends the streak, otherwise it resets
    const completedAll = stored.goals.length > 0 && stored.goals.every(g => g.done);
    return { date: today, goals: [], streak: completedAll ? stored.streak + 1 : 0 };
  } catch {
    return fallback;
  }
}

function write(data: GoalsData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

/** Daily goals that reset every day. Completing every goal extends the streak. */
export function useGoals() {
  const [data, setData] = useState<GoalsData>(read);

  const update = useCallback((fn: (d: GoalsData) => GoalsData) => {
    setData(prev => {
      const next = fn(prev);
      write(next);
      return next;
    });
  }, []);

  const addGoal = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    update(d => ({ ...d, goals: [...d.goals, { id: makeId(), text: trimmed, done: false }] }));
  }, [update]);

  const toggleGoal = useCallback((id: string) => {
    update(d => ({ ...d, goals: d.goals.map(g => (g.id === id ? { ...g, done: !g.done } : g)) }));
  }, [update]);

  const removeGoal = useCallback((id: string) => {
    update(d => ({ ...d, goals: d.goals.filter(g => g.id !== id) }));
  }, [update]);

  const done = data.goals.filter(g => g.done).length;
  return {
    goals: data.goals,
    streak: data.streak,
    done,
    total: data.goals.length,
    addGoal,
    toggleGoal,
    removeGoal,
  };
}
