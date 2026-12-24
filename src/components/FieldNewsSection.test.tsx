import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FieldNewsSection } from './FieldNewsSection';
import type { FieldNewsItem } from '../types';

const items: FieldNewsItem[] = [
  {
    field: 'healthcare',
    label: 'Healthcare & Medicine',
    headline: 'I Connected a FreeStyle Libre to Claude',
    summary: 'What building an always-on glucose watcher taught us about insulin and alerts.',
    url: 'https://dev.to/example/glucose',
    source: 'Dev.to',
    publishedAt: '2026-12-23T10:00:00Z',
  },
  {
    field: 'education',
    label: 'Education',
    headline: 'I built an AI tutor that refuses to give answers',
    summary: 'Every EdTech product demo looks the same — this one makes students think.',
    url: 'https://dev.to/example/tutor',
    source: 'Dev.to',
    publishedAt: '2026-12-23T09:00:00Z',
  },
];

describe('FieldNewsSection', () => {
  it('renders the section heading', () => {
    render(<FieldNewsSection items={items} />);
    expect(screen.getByRole('heading', { name: /ai in different fields/i })).toBeInTheDocument();
  });

  it('renders each field label as a badge', () => {
    render(<FieldNewsSection items={items} />);
    expect(screen.getByText('Healthcare & Medicine')).toBeInTheDocument();
    expect(screen.getByText('Education')).toBeInTheDocument();
  });

  it('writes the article summary on the page', () => {
    render(<FieldNewsSection items={items} />);
    expect(screen.getByText(/always-on glucose watcher/i)).toBeInTheDocument();
    expect(screen.getByText(/makes students think/i)).toBeInTheDocument();
  });

  it('puts the source link under each summary', () => {
    render(<FieldNewsSection items={items} />);
    const links = screen.getAllByRole('link', { name: /read the source/i });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', 'https://dev.to/example/glucose');
    expect(links[1]).toHaveAttribute('href', 'https://dev.to/example/tutor');
  });

  it('renders nothing when there are no items', () => {
    const { container } = render(<FieldNewsSection items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
