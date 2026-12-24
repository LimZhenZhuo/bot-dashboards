import { useState, useEffect, useCallback } from 'react';
import { useLocalStorageState, makeId } from './useLocalStorageState';

export interface WorldClock {
  id: string;
  label: string;
  /** IANA time zone, e.g. "Asia/Kuala_Lumpur" */
  timeZone: string;
}

export const DEFAULT_CLOCKS: WorldClock[] = [
  { id: 'kl', label: 'Kuala Lumpur', timeZone: 'Asia/Kuala_Lumpur' },
  { id: 'utc', label: 'UTC', timeZone: 'UTC' },
  { id: 'sf', label: 'San Francisco', timeZone: 'America/Los_Angeles' },
  { id: 'tokyo', label: 'Tokyo', timeZone: 'Asia/Tokyo' },
];

export function useWorldClocks() {
  const [clocks, setClocks] = useLocalStorageState<WorldClock[]>('live-dashboard-world-clocks', DEFAULT_CLOCKS);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const addClock = useCallback((label: string, timeZone: string) => {
    const l = label.trim();
    if (!l || !timeZone) return;
    setClocks(prev => [...prev, { id: makeId(), label: l, timeZone }]);
  }, [setClocks]);

  const removeClock = useCallback((id: string) => {
    setClocks(prev => prev.filter(c => c.id !== id));
  }, [setClocks]);

  return { clocks, now, addClock, removeClock };
}
