import { useState, useEffect, useCallback, useRef } from 'react';
import type { Brief } from '../types';

const SEEN_KEY = 'live-dashboard-seen-brief-ids';

function loadSeenIds(): Set<string> {
  try {
    const stored = localStorage.getItem(SEEN_KEY);
    if (stored) return new Set(JSON.parse(stored) as string[]);
  } catch {
    // Ignore parse errors
  }
  return new Set();
}

function saveSeenIds(ids: Set<string>) {
  try {
    // Keep the set bounded — only the most recent 500 ids
    localStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(ids).slice(-500)));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Tracks which briefs the user has already seen and detects new ones.
 * Exposes permission state and a notifier that fires browser
 * notifications for newly arrived briefs.
 */
export function useNotifications(briefs: Brief[]) {
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  );
  const [newIds, setNewIds] = useState<string[]>([]);
  const seenRef = useRef<Set<string>>(loadSeenIds());
  const firstRunRef = useRef(true);

  useEffect(() => {
    if (briefs.length === 0) return;

    const seen = seenRef.current;
    const incoming = new Set(briefs.map(b => b.id));
    const fresh = briefs.filter(b => !seen.has(b.id)).map(b => b.id);

    if (firstRunRef.current) {
      // First load: mark everything as seen without notifying
      firstRunRef.current = false;
    } else if (fresh.length > 0) {
      setNewIds(prev => [...new Set([...prev, ...fresh])]);
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        const title = fresh.length === 1
          ? 'New brief arrived'
          : `${fresh.length} new briefs arrived`;
        try {
          new Notification(title, {
            body: briefs.find(b => b.id === fresh[0])?.title ?? '',
            icon: '/bot-dashboards/favicon.svg',
            tag: 'live-dashboard-new-briefs',
          });
        } catch {
          // Some browsers block the constructor; ignore
        }
      }
    }

    for (const id of incoming) seen.add(id);
    saveSeenIds(seen);
  }, [briefs]);

  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return 'denied' as NotificationPermission;
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const clearNew = useCallback(() => setNewIds([]), []);

  const isNew = useCallback((id: string) => newIds.includes(id), [newIds]);

  return { permission, requestPermission, newIds, clearNew, isNew };
}
