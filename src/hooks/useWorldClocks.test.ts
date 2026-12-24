import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWorldClocks } from './useWorldClocks';

describe('useWorldClocks', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts with the default clocks', () => {
    const { result } = renderHook(() => useWorldClocks());
    expect(result.current.clocks).toHaveLength(4);
    expect(result.current.clocks.map(c => c.label)).toContain('Kuala Lumpur');
    expect(result.current.clocks.map(c => c.label)).toContain('UTC');
  });

  it('adds a clock', () => {
    const { result } = renderHook(() => useWorldClocks());
    act(() => result.current.addClock('London', 'Europe/London'));
    expect(result.current.clocks).toHaveLength(5);
    expect(result.current.clocks[4].label).toBe('London');
    expect(result.current.clocks[4].timeZone).toBe('Europe/London');
  });

  it('ignores blank labels', () => {
    const { result } = renderHook(() => useWorldClocks());
    act(() => result.current.addClock('', 'Europe/London'));
    expect(result.current.clocks).toHaveLength(4);
  });

  it('removes a clock and persists', () => {
    const { result } = renderHook(() => useWorldClocks());
    act(() => result.current.removeClock('kl'));
    expect(result.current.clocks).toHaveLength(3);
    const stored = JSON.parse(window.localStorage.getItem('live-dashboard-world-clocks') ?? '[]');
    expect(stored).toHaveLength(3);
  });
});
