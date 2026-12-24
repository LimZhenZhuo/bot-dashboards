import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocalStorageState, todayStr } from './useLocalStorageState';

export type PomodoroPhase = 'idle' | 'focus' | 'break';

interface PomodoroPersist {
  settings: { focusMin: number; breakMin: number };
  /** Completed focus sessions per local date (YYYY-MM-DD -> count) */
  sessions: Record<string, number>;
  /** Recent completed focus sessions, newest first (capped at 100) */
  history: { completedAt: string }[];
}

const DEFAULTS: PomodoroPersist = {
  settings: { focusMin: 25, breakMin: 5 },
  sessions: {},
  history: [],
};

/**
 * Focus timer with work/break phases. The countdown is anchored to a target
 * timestamp (not decremented ticks) so it stays accurate even when the tab
 * is throttled in the background.
 */
export function usePomodoro() {
  const [persist, setPersist] = useLocalStorageState<PomodoroPersist>('live-dashboard-pomodoro', DEFAULTS);
  const [phase, setPhase] = useState<PomodoroPhase>('idle');
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(persist.settings.focusMin * 60);

  const persistRef = useRef(persist);
  persistRef.current = persist;
  /** The focus-session end timestamp already logged — guards against the
   *  interval firing several times before React re-renders. */
  const completedEndsAtRef = useRef<number | null>(null);

  const completeFocus = useCallback(() => {
    const key = todayStr();
    setPersist(prev => ({
      ...prev,
      sessions: { ...prev.sessions, [key]: (prev.sessions[key] ?? 0) + 1 },
      history: [{ completedAt: new Date().toISOString() }, ...prev.history].slice(0, 100),
    }));
  }, [setPersist]);

  useEffect(() => {
    if (phase === 'idle' || paused || endsAt == null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left > 0) return;
      if (phase === 'focus') {
        // Log one session per focus window, even if the interval fires
        // several times before the phase state commits.
        if (completedEndsAtRef.current !== endsAt) {
          completedEndsAtRef.current = endsAt;
          completeFocus();
        }
        const { breakMin } = persistRef.current.settings;
        setPhase('break');
        setEndsAt(Date.now() + breakMin * 60_000);
        setSecondsLeft(breakMin * 60);
      } else {
        const { focusMin } = persistRef.current.settings;
        setPhase('idle');
        setEndsAt(null);
        setPaused(false);
        setSecondsLeft(focusMin * 60);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [phase, endsAt, paused, completeFocus]);

  const start = useCallback(() => {
    if (phase === 'idle') {
      const { focusMin } = persistRef.current.settings;
      setPhase('focus');
      setPaused(false);
      setEndsAt(Date.now() + focusMin * 60_000);
      setSecondsLeft(focusMin * 60);
    } else if (paused && remainingMs != null) {
      setEndsAt(Date.now() + remainingMs);
      setRemainingMs(null);
      setPaused(false);
    }
  }, [phase, paused, remainingMs]);

  const pause = useCallback(() => {
    if (phase !== 'idle' && !paused && endsAt != null) {
      setRemainingMs(Math.max(0, endsAt - Date.now()));
      setPaused(true);
    }
  }, [phase, paused, endsAt]);

  const reset = useCallback(() => {
    setPhase('idle');
    setEndsAt(null);
    setRemainingMs(null);
    setPaused(false);
    setSecondsLeft(persistRef.current.settings.focusMin * 60);
  }, []);

  /** Jump to the next phase without logging a completed session. */
  const skip = useCallback(() => {
    if (phase === 'focus') {
      const { breakMin } = persistRef.current.settings;
      setPhase('break');
      setPaused(false);
      setEndsAt(Date.now() + breakMin * 60_000);
      setSecondsLeft(breakMin * 60);
    } else if (phase === 'break') {
      reset();
    }
  }, [phase, reset]);

  const setFocusMin = useCallback((min: number) => {
    setPersist(prev => ({ ...prev, settings: { ...prev.settings, focusMin: min } }));
    if (phase === 'idle') setSecondsLeft(min * 60);
  }, [setPersist, phase]);

  const setBreakMin = useCallback((min: number) => {
    setPersist(prev => ({ ...prev, settings: { ...prev.settings, breakMin: min } }));
  }, [setPersist]);

  return {
    phase,
    secondsLeft,
    paused,
    running: phase !== 'idle' && !paused,
    sessionsToday: persist.sessions[todayStr()] ?? 0,
    history: persist.history,
    focusMin: persist.settings.focusMin,
    breakMin: persist.settings.breakMin,
    start,
    pause,
    reset,
    skip,
    setFocusMin,
    setBreakMin,
  };
}
