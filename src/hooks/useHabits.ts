import { useCallback } from 'react';
import { useLocalStorageState, todayStr, makeId } from './useLocalStorageState';

export interface Habit {
  id: string;
  name: string;
  /** Color key from HABIT_COLORS */
  color: string;
  createdAt: string;
  /** Done dates (local YYYY-MM-DD -> 1) */
  done: Record<string, 1>;
}

export const HABIT_COLORS = ['cyan', 'magenta', 'purple', 'green', 'amber', 'pink'] as const;
export type HabitColor = (typeof HABIT_COLORS)[number];

/** Consecutive done days ending today (today itself is optional). */
export function habitStreak(habit: Habit): number {
  let streak = 0;
  const d = new Date();
  if (!habit.done[todayStr(d)]) d.setDate(d.getDate() - 1);
  while (habit.done[todayStr(d)]) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function useHabits() {
  const [habits, setHabits] = useLocalStorageState<Habit[]>('live-dashboard-habits', []);

  const addHabit = useCallback((name: string, color: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setHabits(prev => [
      ...prev,
      { id: makeId(), name: trimmed, color, createdAt: new Date().toISOString(), done: {} },
    ]);
  }, [setHabits]);

  const removeHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  }, [setHabits]);

  const toggleDate = useCallback((id: string, date: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const done = { ...h.done };
      if (done[date]) delete done[date];
      else done[date] = 1;
      return { ...h, done };
    }));
  }, [setHabits]);

  const toggleToday = useCallback((id: string) => {
    toggleDate(id, todayStr());
  }, [toggleDate]);

  return { habits, addHabit, removeHabit, toggleDate, toggleToday };
}
