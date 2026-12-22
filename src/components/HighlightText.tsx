import { Fragment, useMemo } from 'react';

interface HighlightTextProps {
  text: string;
  query: string;
  className?: string;
}

/**
 * Renders text with all case-insensitive occurrences of `query` wrapped
 * in <mark>. Returns plain text when the query is empty.
 */
export function HighlightText({ text, query, className }: HighlightTextProps) {
  const parts = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return null;
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    return text.split(regex);
  }, [text, query]);

  if (!parts) return <span className={className}>{text}</span>;

  const lowered = query.trim().toLowerCase();
  return (
    <span className={className}>
      {parts.map((part, i) =>
        part.toLowerCase() === lowered ? (
          <mark key={i} className="rounded-sm bg-primary/20 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </span>
  );
}
