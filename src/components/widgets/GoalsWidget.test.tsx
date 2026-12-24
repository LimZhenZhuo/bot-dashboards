import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { GoalsWidget } from './GoalsWidget';

describe('GoalsWidget', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the panel title and empty state', () => {
    render(<GoalsWidget />);
    expect(screen.getByText('[ DAILY_GOALS ]')).toBeInTheDocument();
    expect(screen.getByText(/no goals yet/i)).toBeInTheDocument();
  });

  it('adds a goal via the form', () => {
    render(<GoalsWidget />);
    fireEvent.change(screen.getByLabelText('Add a goal for today'), { target: { value: 'Ship the widget' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add goal' }));
    expect(screen.getByText('Ship the widget')).toBeInTheDocument();
    expect(screen.getByText('0/1 complete')).toBeInTheDocument();
  });

  it('toggles a goal done', () => {
    render(<GoalsWidget />);
    fireEvent.change(screen.getByLabelText('Add a goal for today'), { target: { value: 'done thing' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add goal' }));
    fireEvent.click(screen.getByRole('button', { name: /mark "done thing" as done/i }));
    expect(screen.getByText('1/1 complete')).toBeInTheDocument();
  });

  it('removes a goal', () => {
    render(<GoalsWidget />);
    fireEvent.change(screen.getByLabelText('Add a goal for today'), { target: { value: 'temp' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add goal' }));
    fireEvent.click(screen.getByRole('button', { name: /remove goal: temp/i }));
    expect(screen.queryByText('temp')).not.toBeInTheDocument();
  });
});
