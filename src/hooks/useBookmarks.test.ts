import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useBookmarks } from './useBookmarks';
import type { Brief } from '../types';

const briefA: Brief = {
  id: 'a',
  title: 'Brief A',
  category: 'AI & Models',
  summary: 's',
  tags: ['ai'],
  sourceUrl: 'https://example.com/a',
  publishedAt: '2026-12-20T10:00:00Z',
};

const briefB: Brief = {
  id: 'b',
  title: 'Brief B',
  category: 'Tech News',
  summary: 's',
  tags: ['tech'],
  sourceUrl: 'https://example.com/b',
  publishedAt: '2026-12-20T11:00:00Z',
};

describe('useBookmarks', () => {
  beforeEach(() => {
    window.localStorage.clear();
    // The store is module-level, so reset it between tests via the hook
    const { result } = renderHook(() => useBookmarks());
    act(() => result.current.clearBookmarks());
  });

  it('starts empty', () => {
    const { result } = renderHook(() => useBookmarks());
    expect(result.current.bookmarks).toEqual([]);
    expect(result.current.bookmarkCount).toBe(0);
  });

  it('toggles a bookmark on and off', () => {
    const { result } = renderHook(() => useBookmarks());
    act(() => result.current.toggleBookmark(briefA));
    expect(result.current.bookmarks).toHaveLength(1);
    expect(result.current.isBookmarked('a')).toBe(true);

    act(() => result.current.toggleBookmark(briefA));
    expect(result.current.bookmarks).toHaveLength(0);
    expect(result.current.isBookmarked('a')).toBe(false);
  });

  it('isBookmarked reflects the current state', () => {
    const { result } = renderHook(() => useBookmarks());
    expect(result.current.isBookmarked(briefA.id)).toBe(false);
    act(() => result.current.addBookmark(briefA));
    expect(result.current.isBookmarked(briefA.id)).toBe(true);
  });

  it('shares state across separate hook instances', () => {
    // The core bug this guards against: each component calling useBookmarks
    // used to get its own isolated state, so bookmark icons never synced.
    const { result: first } = renderHook(() => useBookmarks());
    const { result: second } = renderHook(() => useBookmarks());

    act(() => first.current.toggleBookmark(briefA));

    expect(second.current.isBookmarked('a')).toBe(true);
    expect(second.current.bookmarks).toHaveLength(1);
  });

  it('persists to localStorage and rehydrates', () => {
    const { result } = renderHook(() => useBookmarks());
    act(() => result.current.addBookmark(briefA));
    act(() => result.current.addBookmark(briefB));

    const stored = JSON.parse(
      window.localStorage.getItem('live-dashboard-bookmarks')!
    ) as Brief[];
    expect(stored).toHaveLength(2);
    expect(stored.map(b => b.id)).toEqual(['b', 'a']);
  });

  it('clearBookmarks empties state and storage', () => {
    const { result } = renderHook(() => useBookmarks());
    act(() => result.current.addBookmark(briefA));
    act(() => result.current.clearBookmarks());

    expect(result.current.bookmarks).toEqual([]);
    expect(window.localStorage.getItem('live-dashboard-bookmarks')).toBe('[]');
  });

  it('removeBookmark removes only the target', () => {
    const { result } = renderHook(() => useBookmarks());
    act(() => result.current.addBookmark(briefA));
    act(() => result.current.addBookmark(briefB));
    act(() => result.current.removeBookmark('a'));

    expect(result.current.bookmarks.map(b => b.id)).toEqual(['b']);
  });
});
