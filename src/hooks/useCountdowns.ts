import { useCallback } from 'react';
import { useLocalStorageState, makeId } from './useLocalStorageState';

export interface Countdown {
  id: string;
  label: string;
  /** ISO date string (deadline / event date) */
  date: string;
  color: string;
}

export const COUNTDOWN_COLORS = ['cyan', 'magenta', 'purple', 'green', 'amber', 'pink'] as const;

export function useCountdowns() {
  const [countdowns, setCountdowns] = useLocalStorageState<Countdown[]>('live-dashboard-countdowns', []);

  const addCountdown = useCallback((label: string, date: string, color: string) => {
    const trimmed = label.trim();
    if (!trimmed || !date) return;
    setCountdowns(prev => [...prev, { id: makeId(), label: trimmed, date, color }]);
  }, [setCountdowns]);

  const removeCountdown = useCallback((id: string) => {
    setCountdowns(prev => prev.filter(c => c.id !== id));
  }, [setCountdowns]);

  return { countdowns, addCountdown, removeCountdown };
}
