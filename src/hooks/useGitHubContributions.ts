import { useState, useEffect } from 'react';

export interface ContributionDay {
  /** YYYY-MM-DD */
  date: string;
  count: number;
}

export interface ContributionsData {
  days: ContributionDay[];
  /** Consecutive days with >=1 contribution ending today (today optional) */
  currentStreak: number;
  totalLastYear: number;
}

interface CachedContributions {
  username: string;
  data: ContributionsData;
  fetchedAt: number;
}

const CACHE_KEY = 'live-dashboard-github-contributions';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

/**
 * Fetches the GitHub contribution calendar for a username. The REST API
 * doesn't expose the calendar without auth, so this reads the public
 * github-contributions JSON endpoint (no token needed).
 */
export function useGitHubContributions(username: string) {
  const [data, setData] = useState<ContributionsData | null>(() => readCache(username));
  const [loading, setLoading] = useState(() => readCache(username) === null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!username) return;
    if (readCache(username)) return;

    let cancelled = false;
    fetch(`https://github-contributions-api.jogruber.de/v4/${username}`)
      .then(res => {
        if (!res.ok) throw new Error(`Contributions API responded with ${res.status}`);
        return res.json() as Promise<{ total: Record<string, number>; contributions: { date: string; count: number; level: number }[] }>;
      })
      .then(json => {
        if (cancelled) return;
        const days: ContributionDay[] = json.contributions.map(c => ({ date: c.date, count: c.count }));
        const parsed: ContributionsData = {
          days,
          currentStreak: computeStreak(days),
          totalLastYear: days.reduce((sum, d) => sum + d.count, 0),
        };
        writeCache(username, parsed);
        setData(parsed);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  return { data, loading, error };
}

function computeStreak(days: ContributionDay[]): number {
  const byDate = new Map(days.map(d => [d.date, d.count]));
  const today = new Date();
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if ((byDate.get(key(today)) ?? 0) === 0) today.setDate(today.getDate() - 1);
  let streak = 0;
  while ((byDate.get(key(today)) ?? 0) > 0) {
    streak++;
    today.setDate(today.getDate() - 1);
  }
  return streak;
}

function readCache(username: string): ContributionsData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached: CachedContributions = JSON.parse(raw);
    if (!cached?.data || cached.username !== username) return null;
    if (Date.now() - cached.fetchedAt > CACHE_TTL_MS) return null;
    return cached.data;
  } catch {
    return null;
  }
}

function writeCache(username: string, data: ContributionsData) {
  try {
    const cached: CachedContributions = { username, data, fetchedAt: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch {
    // Ignore storage errors
  }
}
