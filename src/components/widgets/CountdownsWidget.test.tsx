import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CountdownsWidget } from './CountdownsWidget';

describe('CountdownsWidget', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the panel title and empty state', () => {
    render(<CountdownsWidget />);
    expect(screen.getByText('[ COUNTDOWNS ]')).toBeInTheDocument();
    expect(screen.getByText(/no countdowns/i)).toBeInTheDocument();
  });

  it('adds a countdown and shows days remaining', () => {
    render(<CountdownsWidget />);
    fireEvent.change(screen.getByLabelText('Countdown label'), { target: { value: 'New Year' } });
    const future = new Date();
    future.setDate(future.getDate() + 10);
    const iso = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}-${String(future.getDate()).padStart(2, '0')}`;
    fireEvent.change(screen.getByLabelText('Countdown date'), { target: { value: iso } });
    fireEvent.click(screen.getByRole('button', { name: 'Add countdown' }));
    expect(screen.getByText('New Year')).toBeInTheDocument();
    expect(screen.getByText('10d')).toBeInTheDocument();
  });

  it('shows TODAY for a countdown due today', () => {
    render(<CountdownsWidget />);
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    fireEvent.change(screen.getByLabelText('Countdown label'), { target: { value: 'Due now' } });
    fireEvent.change(screen.getByLabelText('Countdown date'), { target: { value: iso } });
    fireEvent.click(screen.getByRole('button', { name: 'Add countdown' }));
    expect(screen.getByText('TODAY')).toBeInTheDocument();
  });

  it('removes a countdown', () => {
    render(<CountdownsWidget />);
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    fireEvent.change(screen.getByLabelText('Countdown label'), { target: { value: 'temp' } });
    fireEvent.change(screen.getByLabelText('Countdown date'), { target: { value: iso } });
    fireEvent.click(screen.getByRole('button', { name: 'Add countdown' }));
    fireEvent.click(screen.getByRole('button', { name: /remove countdown: temp/i }));
    expect(screen.queryByText('temp')).not.toBeInTheDocument();
  });
});
