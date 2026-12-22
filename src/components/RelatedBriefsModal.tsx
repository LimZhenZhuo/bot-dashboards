import { useEffect, useRef } from 'react';
import { X, Tag, Clock, ExternalLink } from 'lucide-react';
import { cn, formatRelativeTime, getCategoryColor } from '../lib/utils';
import type { Brief } from '../types';

interface RelatedBriefsModalProps {
  brief: Brief;
  related: Brief[];
  onClose: () => void;
  onTagClick: (tag: string) => void;
}

export function RelatedBriefsModal({ brief, related, onClose, onTagClick }: RelatedBriefsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    dialogRef.current?.focus();
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="related-title">
      <div className="fixed inset-0 bg-black/50 animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-xl animate-slide-up outline-none"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id="related-title" className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Related articles
            </h3>
            <p className="mt-1 line-clamp-2 text-sm font-medium text-foreground">{brief.title}</p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Close related articles"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {related.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No related articles found for this brief.
          </p>
        ) : (
          <ul className="max-h-80 space-y-2 overflow-y-auto">
            {related.map(item => (
              <li key={item.id}>
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg border border-border bg-background/60 p-3 transition-colors hover:border-primary/40 hover:bg-accent"
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className={cn('inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium', getCategoryColor(item.category))}>
                      {item.category}
                    </span>
                    <time className="flex items-center gap-1 text-[11px] text-muted-foreground" dateTime={item.publishedAt}>
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {formatRelativeTime(item.publishedAt)}
                    </time>
                    <ExternalLink className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <p className="line-clamp-2 text-sm font-medium text-foreground">{item.title}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {item.tags.slice(0, 4).map(tag => (
                      <button
                        key={tag}
                        onClick={(e) => {
                          e.preventDefault();
                          onTagClick(tag);
                          onClose();
                        }}
                        className="inline-flex items-center gap-0.5 rounded-full border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                        aria-label={`Filter by tag: ${tag}`}
                      >
                        <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                        {tag}
                      </button>
                    ))}
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
