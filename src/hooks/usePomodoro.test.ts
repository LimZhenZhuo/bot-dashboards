import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePomodoro } from './usePomodoro';

describe('usePomodoro', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts idle with default 25/5 settings', () => {
    const { result } = renderHook(() => usePomodoro());
    expect(result.current.phase).toBe('idle');
    expect(result.current.secondsLeft).toBe(25 * 60);
    expect(result.current.focusMin).toBe(25);
    expect(result.current.breakMin).toBe(5);
    expect(result.current.sessionsToday).toBe(0);
  });

  it('starts a focus session', () => {
    const { result } = renderHook(() => usePomodoro());
    act(() => result.current.start());
    expect(result.current.phase).toBe('focus');
    expect(result.current.running).toBe(true);
  });

  it('pauses and resumes', () => {
    const { result } = renderHook(() => usePomodoro());
    act(() => result.current.start());
    act(() => result.current.pause());
    expect(result.current.running).toBe(false);
    expect(result.current.paused).toBe(true);
    act(() => result.current.start());
    expect(result.current.running).toBe(true);
  });

  it('logs a completed session and switches to break', () => {
    const { result } = renderHook(() => usePomodoro());
    act(() => result.current.setFocusMin(1)); // 1-minute focus for the test
    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(result.current.phase).toBe('break');
    expect(result.current.sessionsToday).toBe(1);
    // Persisted
    const stored = JSON.parse(window.localStorage.getItem('live-dashboard-pomodoro') ?? '{}');
    expect(Object.values(stored.sessions)[0]).toBe(1);
  });

  it('resets to idle', () => {
    const { result } = renderHook(() => usePomodoro());
    act(() => result.current.start());
    act(() => result.current.reset());
    expect(result.current.phase).toBe('idle');
    expect(result.current.secondsLeft).toBe(25 * 60);
  });

  it('persists settings changes', () => {
    const { result } = renderHook(() => usePomodoro());
    act(() => result.current.setFocusMin(50));
    act(() => result.current.setBreakMin(10));
    const stored = JSON.parse(window.localStorage.getItem('live-dashboard-pomodoro') ?? '{}');
    expect(stored.settings).toEqual({ focusMin: 50, breakMin: 10 });
  });
});
