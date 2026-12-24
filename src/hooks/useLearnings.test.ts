import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLearnings } from './useLearnings';

describe('useLearnings', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty', () => {
    const { result } = renderHook(() => useLearnings());
    expect(result.current.learnings).toEqual([]);
  });

  it('adds a learning and persists it', () => {
    const { result } = renderHook(() => useLearnings());
    act(() => result.current.addLearning('Learned how MCP servers work'));

    expect(result.current.learnings).toHaveLength(1);
    expect(result.current.learnings[0].text).toBe('Learned how MCP servers work');
    expect(result.current.learnings[0].id).toBeTruthy();
    expect(result.current.learnings[0].createdAt).toBeTruthy();

    const stored = JSON.parse(window.localStorage.getItem('live-dashboard-learnings') ?? '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0].text).toBe('Learned how MCP servers work');
  });

  it('ignores blank input', () => {
    const { result } = renderHook(() => useLearnings());
    act(() => result.current.addLearning('   '));
    expect(result.current.learnings).toEqual([]);
  });

  it('prepends newest entries first', () => {
    const { result } = renderHook(() => useLearnings());
    act(() => result.current.addLearning('first'));
    act(() => result.current.addLearning('second'));
    expect(result.current.learnings.map(l => l.text)).toEqual(['second', 'first']);
  });

  it('removes a learning by id and persists the change', () => {
    const { result } = renderHook(() => useLearnings());
    act(() => result.current.addLearning('keep me'));
    act(() => result.current.addLearning('remove me'));
    const doomed = result.current.learnings.find(l => l.text === 'remove me');

    act(() => result.current.removeLearning(doomed!.id));

    expect(result.current.learnings.map(l => l.text)).toEqual(['keep me']);
    const stored = JSON.parse(window.localStorage.getItem('live-dashboard-learnings') ?? '[]');
    expect(stored.map((l: { text: string }) => l.text)).toEqual(['keep me']);
  });

  it('loads previously stored learnings on init', () => {
    window.localStorage.setItem('live-dashboard-learnings', JSON.stringify([
      { id: 'abc', text: 'persisted learning', createdAt: '2026-12-01T00:00:00Z' },
    ]));
    const { result } = renderHook(() => useLearnings());
    expect(result.current.learnings).toHaveLength(1);
    expect(result.current.learnings[0].text).toBe('persisted learning');
  });
});
