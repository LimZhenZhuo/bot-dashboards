import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HabitHeatmapWidget } from './HabitHeatmapWidget';

describe('HabitHeatmapWidget', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the panel title and empty state', () => {
    render(<HabitHeatmapWidget />);
    expect(screen.getByText('[ HABIT_TRACKER ]')).toBeInTheDocument();
    expect(screen.getByText(/no habits yet/i)).toBeInTheDocument();
  });

  it('adds a habit and renders heatmap cells', () => {
    render(<HabitHeatmapWidget />);
    fireEvent.change(screen.getByLabelText('Add a habit'), { target: { value: 'Read daily' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }));
    expect(screen.getByText('Read daily')).toBeInTheDocument();
    // 35 heatmap cells for the new habit
    const heatmap = screen.getByRole('img', { name: /read daily: 0 days completed/i });
    expect(heatmap.children).toHaveLength(35);
  });

  it('marks today done via the checkbox', () => {
    render(<HabitHeatmapWidget />);
    fireEvent.change(screen.getByLabelText('Add a habit'), { target: { value: 'meditate' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }));
    fireEvent.click(screen.getByRole('button', { name: /mark "meditate" as done today/i }));
    expect(screen.getByRole('img', { name: /meditate: 1 days completed/i })).toBeInTheDocument();
  });

  it('removes a habit', () => {
    render(<HabitHeatmapWidget />);
    fireEvent.change(screen.getByLabelText('Add a habit'), { target: { value: 'temp habit' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add habit' }));
    fireEvent.click(screen.getByRole('button', { name: /remove habit: temp habit/i }));
    expect(screen.queryByText('temp habit')).not.toBeInTheDocument();
  });
});
