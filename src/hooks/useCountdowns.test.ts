import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCountdowns } from './useCountdowns';

describe('useCountdowns', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty', () => {
    const { result } = renderHook(() => useCountdowns());
    expect(result.current.countdowns).toEqual([]);
  });

  it('adds a countdown', () => {
    const { result } = renderHook(() => useCountdowns());
    act(() => result.current.addCountdown('Launch', '2027-01-01', 'cyan'));
    expect(result.current.countdowns).toHaveLength(1);
    expect(result.current.countdowns[0].label).toBe('Launch');
    expect(result.current.countdowns[0].date).toBe('2027-01-01');
    expect(result.current.countdowns[0].color).toBe('cyan');
  });

  it('rejects blank label or date', () => {
    const { result } = renderHook(() => useCountdowns());
    act(() => result.current.addCountdown('', '2027-01-01', 'cyan'));
    act(() => result.current.addCountdown('No date', '', 'cyan'));
    expect(result.current.countdowns).toEqual([]);
  });

  it('removes a countdown', () => {
    const { result } = renderHook(() => useCountdowns());
    act(() => result.current.addCountdown('gone', '2027-01-01', 'pink'));
    act(() => result.current.removeCountdown(result.current.countdowns[0].id));
    expect(result.current.countdowns).toEqual([]);
  });

  it('persists countdowns', () => {
    const { result } = renderHook(() => useCountdowns());
    act(() => result.current.addCountdown('persisted', '2027-01-01', 'green'));
    const stored = JSON.parse(window.localStorage.getItem('live-dashboard-countdowns') ?? '[]');
    expect(stored[0].label).toBe('persisted');
  });
});
