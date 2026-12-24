import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PomodoroWidget } from './PomodoroWidget';

describe('PomodoroWidget', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the timer in READY state with default 25 minutes', () => {
    render(<PomodoroWidget />);
    expect(screen.getByText('[ FOCUS_TIMER ]')).toBeInTheDocument();
    expect(screen.getByText('25:00')).toBeInTheDocument();
    expect(screen.getByText('READY')).toBeInTheDocument();
    expect(screen.getByText('0 today')).toBeInTheDocument();
  });

  it('starts a focus session', () => {
    render(<PomodoroWidget />);
    fireEvent.click(screen.getByRole('button', { name: /start/i }));
    expect(screen.getByText('FOCUS')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
  });

  it('shows pause and resume', () => {
    render(<PomodoroWidget />);
    fireEvent.click(screen.getByRole('button', { name: /start/i }));
    fireEvent.click(screen.getByRole('button', { name: /pause/i }));
    expect(screen.getByRole('button', { name: /resume/i })).toBeInTheDocument();
  });

  it('adjusts focus minutes', () => {
    render(<PomodoroWidget />);
    fireEvent.change(screen.getByLabelText('Focus minutes'), { target: { value: '50' } });
    expect(screen.getByText('50:00')).toBeInTheDocument();
  });
});
