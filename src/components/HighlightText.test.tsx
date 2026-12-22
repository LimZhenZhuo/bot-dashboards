import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HighlightText } from './HighlightText';

function marks() {
  return document.querySelectorAll('mark');
}

describe('HighlightText', () => {
  it('renders plain text when query is empty', () => {
    render(<HighlightText text="Hello world" query="" />);
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(marks()).toHaveLength(0);
  });

  it('wraps matches in mark elements', () => {
    render(<HighlightText text="AI breakthrough in AI research" query="ai" />);
    expect(marks()).toHaveLength(2);
    expect(marks()[0]).toHaveTextContent('AI');
  });

  it('is case-insensitive', () => {
    render(<HighlightText text="Kernel FLAW found" query="flaw" />);
    expect(marks()[0]).toHaveTextContent('FLAW');
  });

  it('escapes regex special characters in the query', () => {
    render(<HighlightText text="C++ 24.6 (LTS) release" query="C++ 24.6 (" />);
    expect(marks()[0]).toHaveTextContent('C++ 24.6 (');
  });

  it('leaves non-matching text untouched', () => {
    render(<HighlightText text="alpha beta" query="gamma" />);
    expect(screen.getByText('alpha beta')).toBeInTheDocument();
    expect(marks()).toHaveLength(0);
  });
});
