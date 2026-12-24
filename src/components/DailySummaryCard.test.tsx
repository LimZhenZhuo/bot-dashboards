import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DailySummaryCard } from './DailySummaryCard';
import type { DailySummary } from '../types';

const summary: DailySummary = {
  date: '2026-12-23',
  title: 'AI Trending News — December 23, 2026',
  items: [
    {
      headline: 'New model released',
      summary: 'A frontier lab shipped a new model with improved reasoning.',
      url: 'https://example.com/model',
      source: 'Hacker News',
    },
    {
      headline: 'MCP adoption grows',
      summary: 'More tools adopt the Model Context Protocol.',
      url: 'https://example.com/mcp',
      source: 'GitHub',
    },
  ],
};

describe('DailySummaryCard', () => {
  it('renders the summary title', () => {
    render(<DailySummaryCard summary={summary} />);
    expect(screen.getByRole('heading', { name: 'AI Trending News — December 23, 2026' })).toBeInTheDocument();
  });

  it('renders each item with its headline and summary', () => {
    render(<DailySummaryCard summary={summary} />);
    expect(screen.getByText('New model released')).toBeInTheDocument();
    expect(screen.getByText('A frontier lab shipped a new model with improved reasoning.')).toBeInTheDocument();
    expect(screen.getByText('MCP adoption grows')).toBeInTheDocument();
  });

  it('puts the source link under each summary', () => {
    render(<DailySummaryCard summary={summary} />);
    const links = screen.getAllByRole('link', { name: /Read the source/ });
    expect(links[0]).toHaveAttribute('href', 'https://example.com/model');
    expect(links[1]).toHaveAttribute('href', 'https://example.com/mcp');
    expect(screen.getByText('Hacker News')).toBeInTheDocument();
    expect(screen.getByText('GitHub')).toBeInTheDocument();
  });

  it('renders numbered items', () => {
    render(<DailySummaryCard summary={summary} />);
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('shows an empty state when there are no items', () => {
    render(<DailySummaryCard summary={{ date: '2026-12-23', title: 'AI Trending News', items: [] }} />);
    expect(screen.getByText(/No AI trending news in the last 24 hours/i)).toBeInTheDocument();
  });
});
