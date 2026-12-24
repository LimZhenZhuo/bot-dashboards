import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BriefCard } from './BriefCard';

const mockBrief = {
  id: 'brief-1',
  title: 'Test Article Title',
  category: 'AI & Models',
  summary: 'This is a test summary for the article.',
  tags: ['ai', 'machine-learning', 'tech'],
  sourceUrl: 'https://example.com/article',
  // 2 hours ago — keeps relative-time output stable regardless of test run date
  publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
};

const mockOnTagClick = vi.fn();

describe('BriefCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders brief title', () => {
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    expect(screen.getByText('Test Article Title')).toBeInTheDocument();
  });

  it('renders category badge', () => {
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    expect(screen.getByText('AI & Models')).toBeInTheDocument();
  });

  it('renders summary', () => {
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    expect(screen.getByText('This is a test summary for the article.')).toBeInTheDocument();
  });

  it('renders tags', () => {
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    expect(screen.getByText('ai')).toBeInTheDocument();
    expect(screen.getByText('machine-learning')).toBeInTheDocument();
    expect(screen.getByText('tech')).toBeInTheDocument();
  });

  it('renders relative time', () => {
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    expect(screen.getByText(/ago/)).toBeInTheDocument();
  });

  it('renders read more link', () => {
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    const link = screen.getByRole('link', { name: /read/i });
    expect(link).toHaveAttribute('href', 'https://example.com/article');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('calls onTagClick when tag is clicked', () => {
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    const tagButton = screen.getByRole('button', { name: /filter by tag: ai/i });
    fireEvent.click(tagButton);
    expect(mockOnTagClick).toHaveBeenCalledWith('ai');
  });

  it('opens source URL on Enter key', () => {
    window.open = vi.fn();
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    const article = screen.getByRole('button', { name: /open test article title/i });
    fireEvent.keyDown(article, { key: 'Enter' });
    expect(window.open).toHaveBeenCalledWith(
      'https://example.com/article',
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('opens source URL on Space key', () => {
    window.open = vi.fn();
    render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} />);
    const article = screen.getByRole('button', { name: /open test article title/i });
    fireEvent.keyDown(article, { key: ' ' });
    expect(window.open).toHaveBeenCalledWith(
      'https://example.com/article',
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('applies animation delay based on index', () => {
    const { container } = render(<BriefCard brief={mockBrief} index={2} onTagClick={mockOnTagClick} />);
    const article = container.querySelector('article');
    // jsdom's getComputedStyle does not reflect inline animation-delay,
    // so assert on the inline style attribute directly.
    expect(article?.getAttribute('style')).toContain('animation-delay: 100ms');
  });

  it('shows +N for tags beyond 3', () => {
    const briefWithManyTags = {
      ...mockBrief,
      tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6', 'tag7'],
    };
    render(<BriefCard brief={briefWithManyTags} index={0} onTagClick={mockOnTagClick} />);
    expect(screen.getByText('+4')).toBeInTheDocument();
  });

  it('hides summary when it duplicates the title', () => {
    const duplicateBrief = { ...mockBrief, summary: mockBrief.title };
    render(<BriefCard brief={duplicateBrief} index={0} onTagClick={mockOnTagClick} />);
    expect(screen.queryByText('Test Article Title', { selector: 'p' })).not.toBeInTheDocument();
  });

  describe('read tracking', () => {
    it('calls onOpen instead of window.open when provided (Enter key)', () => {
      const onOpen = vi.fn();
      window.open = vi.fn();
      render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} onOpen={onOpen} />);
      const article = screen.getByRole('button', { name: /open test article title/i });
      fireEvent.keyDown(article, { key: 'Enter' });
      expect(onOpen).toHaveBeenCalledWith(mockBrief);
      expect(window.open).not.toHaveBeenCalled();
    });

    it('calls onOpen when the Read link is clicked', () => {
      const onOpen = vi.fn();
      render(<BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} onOpen={onOpen} />);
      fireEvent.click(screen.getByRole('link', { name: /read/i }));
      expect(onOpen).toHaveBeenCalledWith(mockBrief);
    });

    it('dims read briefs', () => {
      const { container } = render(
        <BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} isRead={true} />
      );
      expect(container.querySelector('article')?.className).toContain('opacity-75');
    });

    it('does not dim unread briefs', () => {
      const { container } = render(
        <BriefCard brief={mockBrief} index={0} onTagClick={mockOnTagClick} isRead={false} />
      );
      expect(container.querySelector('article')?.className).not.toContain('opacity-75');
    });
  });
});