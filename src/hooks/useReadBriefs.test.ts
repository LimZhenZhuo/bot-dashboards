import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useReadBriefs } from './useReadBriefs';

describe('useReadBriefs', () => {
  beforeEach(() => {
    window.localStorage.clear();
    // The store is module-level, so reset it between tests via the hook
    const { result } = renderHook(() => useReadBriefs());
    act(() => result.current.clearRead());
  });

  it('starts empty', () => {
    const { result } = renderHook(() => useReadBriefs());
    expect(result.current.readCount).toBe(0);
    expect(result.current.isRead('a')).toBe(false);
  });

  it('marks a brief read once and stays idempotent', () => {
    const { result } = renderHook(() => useReadBriefs());
    act(() => result.current.markRead('a'));
    act(() => result.current.markRead('a'));

    expect(result.current.readCount).toBe(1);
    expect(result.current.isRead('a')).toBe(true);
  });

  it('markManyRead adds only new ids', () => {
    const { result } = renderHook(() => useReadBriefs());
    act(() => result.current.markRead('a'));
    act(() => result.current.markManyRead(['a', 'b', 'c']));

    expect(result.current.readCount).toBe(3);
    expect(result.current.isRead('b')).toBe(true);
    expect(result.current.isRead('c')).toBe(true);
  });

  it('shares state across separate hook instances', () => {
    // Cards, the filter bar and views all subscribe to one store so the
    // "Unread only" filter and card dimming stay in sync.
    const { result: first } = renderHook(() => useReadBriefs());
    const { result: second } = renderHook(() => useReadBriefs());

    act(() => first.current.markRead('a'));

    expect(second.current.isRead('a')).toBe(true);
    expect(second.current.readCount).toBe(1);
  });

  it('persists to localStorage', () => {
    const { result } = renderHook(() => useReadBriefs());
    act(() => result.current.markRead('a'));
    act(() => result.current.markRead('b'));

    const stored = JSON.parse(
      window.localStorage.getItem('live-dashboard-read-brief-ids')!
    ) as string[];
    expect(stored).toEqual(['a', 'b']);
  });

  it('clearRead empties state and storage', () => {
    const { result } = renderHook(() => useReadBriefs());
    act(() => result.current.markRead('a'));
    act(() => result.current.clearRead());

    expect(result.current.readCount).toBe(0);
    expect(window.localStorage.getItem('live-dashboard-read-brief-ids')).toBe('[]');
  });
});
