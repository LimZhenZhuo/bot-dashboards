import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHabits, habitStreak, type Habit } from './useHabits';

function localDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

describe('useHabits', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty', () => {
    const { result } = renderHook(() => useHabits());
    expect(result.current.habits).toEqual([]);
  });

  it('adds a habit with a color', () => {
    const { result } = renderHook(() => useHabits());
    act(() => result.current.addHabit('Read 20 minutes', 'green'));
    expect(result.current.habits).toHaveLength(1);
    expect(result.current.habits[0].name).toBe('Read 20 minutes');
    expect(result.current.habits[0].color).toBe('green');
    expect(result.current.habits[0].done).toEqual({});
  });

  it('ignores blank habit names', () => {
    const { result } = renderHook(() => useHabits());
    act(() => result.current.addHabit('   ', 'cyan'));
    expect(result.current.habits).toEqual([]);
  });

  it('toggles today on and off', () => {
    const { result } = renderHook(() => useHabits());
    act(() => result.current.addHabit('meditate', 'purple'));
    const id = result.current.habits[0].id;
    act(() => result.current.toggleToday(id));
    expect(result.current.habits[0].done[localDate(0)]).toBe(1);
    act(() => result.current.toggleToday(id));
    expect(result.current.habits[0].done[localDate(0)]).toBeUndefined();
  });

  it('removes a habit', () => {
    const { result } = renderHook(() => useHabits());
    act(() => result.current.addHabit('gone soon', 'amber'));
    act(() => result.current.removeHabit(result.current.habits[0].id));
    expect(result.current.habits).toEqual([]);
  });

  it('persists habits', () => {
    const { result } = renderHook(() => useHabits());
    act(() => result.current.addHabit('persisted', 'pink'));
    const stored = JSON.parse(window.localStorage.getItem('live-dashboard-habits') ?? '[]');
    expect(stored[0].name).toBe('persisted');
  });
});

describe('habitStreak', () => {
  it('counts consecutive days ending today', () => {
    const habit: Habit = {
      id: 'x', name: 'test', color: 'cyan', createdAt: '',
      done: { [localDate(0)]: 1, [localDate(1)]: 1, [localDate(2)]: 1 },
    };
    expect(habitStreak(habit)).toBe(3);
  });

  it('counts yesterday-back streak when today is not done yet', () => {
    const habit: Habit = {
      id: 'x', name: 'test', color: 'cyan', createdAt: '',
      done: { [localDate(1)]: 1, [localDate(2)]: 1 },
    };
    expect(habitStreak(habit)).toBe(2);
  });

  it('returns 0 when nothing is done', () => {
    const habit: Habit = { id: 'x', name: 'test', color: 'cyan', createdAt: '', done: {} };
    expect(habitStreak(habit)).toBe(0);
  });

  it('stops at gaps', () => {
    const habit: Habit = {
      id: 'x', name: 'test', color: 'cyan', createdAt: '',
      done: { [localDate(0)]: 1, [localDate(2)]: 1 }, // gap yesterday
    };
    expect(habitStreak(habit)).toBe(1);
  });
});
