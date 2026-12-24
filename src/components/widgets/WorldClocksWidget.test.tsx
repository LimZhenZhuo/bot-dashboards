import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { WorldClocksWidget } from './WorldClocksWidget';

describe('WorldClocksWidget', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders default clocks with ticking times', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T12:00:00Z'));
    render(<WorldClocksWidget />);
    expect(screen.getByText('[ WORLD_CLOCKS ]')).toBeInTheDocument();
    // Scope to the clock list so the timezone <option> doesn't collide
    const list = screen.getAllByRole('listitem');
    expect(list.length).toBe(4);
    expect(within(list[0]).getByText('Kuala Lumpur')).toBeInTheDocument();
    expect(within(list[1]).getByText('UTC')).toBeInTheDocument();
    // UTC clock reads 12:00:00
    expect(within(list[1]).getByText('12:00:00')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('adds a clock from the form', () => {
    render(<WorldClocksWidget />);
    fireEvent.change(screen.getByLabelText('Clock label'), { target: { value: 'Berlin' } });
    fireEvent.change(screen.getByLabelText('Time zone'), { target: { value: 'Europe/Berlin' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add clock' }));
    expect(screen.getByText('Berlin')).toBeInTheDocument();
  });

  it('removes a clock', () => {
    render(<WorldClocksWidget />);
    fireEvent.click(screen.getByRole('button', { name: /remove clock: utc/i }));
    // The clock row is gone; the timezone <option> in the select remains
    const list = screen.getAllByRole('listitem');
    expect(list.length).toBe(3);
    expect(list.some(li => within(li).queryByText('UTC'))).toBe(false);
  });
});
