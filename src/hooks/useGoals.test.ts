import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGoals } from './useGoals';

describe('useGoals', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts with no goals and no streak', () => {
    const { result } = renderHook(() => useGoals());
    expect(result.current.goals).toEqual([]);
    expect(result.current.streak).toBe(0);
    expect(result.current.done).toBe(0);
    expect(result.current.total).toBe(0);
  });

  it('adds a goal', () => {
    const { result } = renderHook(() => useGoals());
    act(() => result.current.addGoal('Ship the sidebar'));
    expect(result.current.goals).toHaveLength(1);
    expect(result.current.goals[0].text).toBe('Ship the sidebar');
    expect(result.current.goals[0].done).toBe(false);
  });

  it('ignores blank goals', () => {
    const { result } = renderHook(() => useGoals());
    act(() => result.current.addGoal('   '));
    expect(result.current.goals).toEqual([]);
  });

  it('toggles a goal done and tracks progress', () => {
    const { result } = renderHook(() => useGoals());
    act(() => result.current.addGoal('one'));
    act(() => result.current.addGoal('two'));
    const id = result.current.goals[0].id;
    act(() => result.current.toggleGoal(id));
    expect(result.current.done).toBe(1);
    expect(result.current.total).toBe(2);
    expect(result.current.goals[0].done).toBe(true);
  });

  it('removes a goal', () => {
    const { result } = renderHook(() => useGoals());
    act(() => result.current.addGoal('remove me'));
    act(() => result.current.removeGoal(result.current.goals[0].id));
    expect(result.current.goals).toEqual([]);
  });

  it('persists goals to localStorage', () => {
    const { result } = renderHook(() => useGoals());
    act(() => result.current.addGoal('persisted'));
    const stored = JSON.parse(window.localStorage.getItem('live-dashboard-goals') ?? '{}');
    expect(stored.goals).toHaveLength(1);
    expect(stored.goals[0].text).toBe('persisted');
  });

  it('extends the streak on day rollover when all goals were done', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    window.localStorage.setItem('live-dashboard-goals', JSON.stringify({
      date: yStr,
      goals: [{ id: 'a', text: 'done', done: true }],
      streak: 2,
    }));
    const { result } = renderHook(() => useGoals());
    expect(result.current.streak).toBe(3);
    expect(result.current.goals).toEqual([]); // fresh day
  });

  it('resets the streak on day rollover when goals were incomplete', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    window.localStorage.setItem('live-dashboard-goals', JSON.stringify({
      date: yStr,
      goals: [{ id: 'a', text: 'not done', done: false }],
      streak: 5,
    }));
    const { result } = renderHook(() => useGoals());
    expect(result.current.streak).toBe(0);
  });
});
