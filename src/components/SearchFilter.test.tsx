import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SearchFilter } from './SearchFilter';

const mockCategories = [
  { id: 'all', label: 'All', count: 10 },
  { id: 'ai-models', label: 'AI & Models', count: 3 },
  { id: 'research-papers', label: 'Research Papers', count: 2 },
  { id: 'open-source', label: 'Open-Source & Dev', count: 3 },
  { id: 'benchmarks', label: 'Benchmarks & Infra', count: 2 },
];

const mockAllTags = ['ai', 'research', 'github', 'tech', 'dev'];

describe('SearchFilter', () => {
  const defaultProps = {
    categories: mockCategories,
    activeCategory: 'all' as const,
    onCategoryChange: vi.fn(),
    searchQuery: '',
    onSearchChange: vi.fn(),
    allTags: mockAllTags,
    selectedTags: [],
    onTagToggle: vi.fn(),
    onClearTags: vi.fn(),
    resultsCount: 10,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders search input', () => {
    render(<SearchFilter {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText(/search briefs/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('renders category pills', () => {
    render(<SearchFilter {...defaultProps} />);
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('AI & Models')).toBeInTheDocument();
    expect(screen.getByText('Research Papers')).toBeInTheDocument();
    expect(screen.getByText('Open-Source & Dev')).toBeInTheDocument();
    expect(screen.getByText('Benchmarks & Infra')).toBeInTheDocument();
  });

  it('shows results count', () => {
    render(<SearchFilter {...defaultProps} />);
    expect(screen.getByText('10 briefs found')).toBeInTheDocument();
  });

  it('calls onSearchChange when typing', () => {
    render(<SearchFilter {...defaultProps} />);
    const input = screen.getByPlaceholderText(/search briefs/i);
    fireEvent.change(input, { target: { value: 'test' } });
    expect(defaultProps.onSearchChange).toHaveBeenCalledWith('test');
  });

  it('calls onCategoryChange when category pill clicked', () => {
    render(<SearchFilter {...defaultProps} />);
    const aiButton = screen.getByRole('button', { name: /ai & models/i });
    fireEvent.click(aiButton);
    expect(defaultProps.onCategoryChange).toHaveBeenCalledWith('ai-models');
  });

  it('highlights active category', () => {
    render(<SearchFilter {...defaultProps, activeCategory: 'ai-models'} />);
    const aiButton = screen.getByRole('button', { name: /ai & models/i });
    expect(aiButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens tag dropdown when clicked', () => {
    render(<SearchFilter {...defaultProps} />);
    const dropdownButton = screen.getByRole('button', { name: /select tags to filter/i });
    fireEvent.click(dropdownButton);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('shows all tags in dropdown', () => {
    render(<SearchFilter {...defaultProps} />);
    const dropdownButton = screen.getByRole('button', { name: /select tags to filter/i });
    fireEvent.click(dropdownButton);
    mockAllTags.forEach(tag => {
      expect(screen.getByRole('option', { name: `#${tag}` })).toBeInTheDocument();
    });
  });

  it('toggles tag selection', () => {
    render(<SearchFilter {...defaultProps} />);
    const dropdownButton = screen.getByRole('button', { name: /select tags to filter/i });
    fireEvent.click(dropdownButton);
    const aiOption = screen.getByRole('option', { name: '#ai' });
    fireEvent.click(aiOption);
    expect(defaultProps.onTagToggle).toHaveBeenCalledWith('ai');
  });

  it('shows selected tags as pills', () => {
    render(<SearchFilter {...defaultProps, selectedTags: ['ai', 'research']} />);
    expect(screen.getByText('#ai')).toBeInTheDocument();
    expect(screen.getByText('#research')).toBeInTheDocument();
  });

  it('removes tag when close button clicked', () => {
    render(<SearchFilter {...defaultProps, selectedTags: ['ai']} />);
    const closeButton = screen.getByRole('button', { name: /remove tag filter: ai/i });
    fireEvent.click(closeButton);
    expect(defaultProps.onTagToggle).toHaveBeenCalledWith('ai');
  });

  it('shows clear all button when tags selected', () => {
    render(<SearchFilter {...defaultProps, selectedTags: ['ai']} />);
    expect(screen.getByRole('button', { name: /clear all/i })).toBeInTheDocument();
  });

  it('clears all tags when clear all clicked', () => {
    render(<SearchFilter {...defaultProps, selectedTags: ['ai', 'research']} />);
    const clearButton = screen.getByRole('button', { name: /clear all/i });
    fireEvent.click(clearButton);
    expect(defaultProps.onClearTags).toHaveBeenCalled();
  });

  it('shows correct results count', () => {
    render(<SearchFilter {...defaultProps, resultsCount: 1} />);
    expect(screen.getByText('1 brief found')).toBeInTheDocument();
    
    render(<SearchFilter {...defaultProps, resultsCount: 5} />);
    expect(screen.getByText('5 briefs found')).toBeInTheDocument();
  });
});