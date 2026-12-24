import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FilterPresets } from './FilterPresets';

const defaultProps = {
  activeCategory: 'all',
  searchQuery: '',
  selectedTags: [],
  onApplyPreset: vi.fn(),
};

describe('FilterPresets', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it('opens the dropdown and lists default presets', () => {
    render(<FilterPresets {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /filter presets/i }));
    expect(screen.getByRole('option', { name: /all articles/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /research papers/i })).toBeInTheDocument();
  });

  it('applies a preset when clicked', () => {
    render(<FilterPresets {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /filter presets/i }));

    const research = screen.getByRole('option', { name: /research papers/i });
    fireEvent.click(research);

    expect(defaultProps.onApplyPreset).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'research-papers', searchQuery: '', selectedTags: [] })
    );
  });

  it('saves the current filters as a new preset', () => {
    render(
      <FilterPresets
        activeCategory="tech-news"
        searchQuery="rust"
        selectedTags={['systems']}
        onApplyPreset={defaultProps.onApplyPreset}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /filter presets/i }));

    const input = screen.getByLabelText('New preset name');
    fireEvent.change(input, { target: { value: 'My Rust Feed' } });
    fireEvent.click(screen.getByRole('button', { name: /save current filters/i }));

    expect(
      screen.getByRole('option', { name: /my rust feed/i })
    ).toBeInTheDocument();
    // Persisted for next visit
    const stored = JSON.parse(
      window.localStorage.getItem('live-dashboard-filter-presets')!
    );
    expect(
      stored.some((p: { name: string }) => p.name === 'My Rust Feed')
    ).toBe(true);
  });

  it('deletes a custom preset but keeps defaults', () => {
    window.localStorage.setItem(
      'live-dashboard-filter-presets',
      JSON.stringify([
        {
          id: 'preset-1',
          name: 'Custom One',
          category: 'all',
          searchQuery: '',
          selectedTags: [],
          createdAt: '2026-12-01T00:00:00Z',
          updatedAt: '2026-12-01T00:00:00Z',
        },
      ])
    );

    render(<FilterPresets {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /filter presets/i }));

    fireEvent.click(screen.getByRole('button', { name: /delete preset: custom one/i }));

    expect(screen.queryByRole('option', { name: /custom one/i })).not.toBeInTheDocument();
    expect(screen.getByRole('option', { name: /all articles/i })).toBeInTheDocument();
  });

  it('does not offer delete for default presets', () => {
    render(<FilterPresets {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /filter presets/i }));

    expect(
      screen.queryByRole('button', { name: /delete preset: all articles/i })
    ).not.toBeInTheDocument();
  });
});
