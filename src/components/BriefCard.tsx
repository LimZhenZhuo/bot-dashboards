import { useState } from 'react';
import { ExternalLink, Tag, Clock, Share2, Copy, Check, Link2 } from 'lucide-react';
import { cn, formatRelativeTime, getCategoryColor } from '../lib/utils';
import { BookmarkButton } from './BookmarkButton';
import { TrendingBadge } from './TrendingBadge';
import { HighlightText } from './HighlightText';
import type { Brief } from '../types';

interface BriefCardProps {
  brief: Brief;
  index: number;
  onTagClick: (tag: string) => void;
  searchQuery?: string;
  onShowRelated?: (brief: Brief) => void;
  variant?: 'grid' | 'list';
  /** True when selected via j/k keyboard navigation */
  isFocused?: boolean;
  /** True when this brief arrived after the user's last visit */
  isNew?: boolean;
  /** True when the user has already opened this brief */
  isRead?: boolean;
  /** Opens the brief (marks it read and opens the source URL) */
  onOpen?: (brief: Brief) => void;
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).catch(() => {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  });
}

function shareArticle(title: string, url: string) {
  if (navigator.share) {
    navigator.share({ title, url }).catch(() => {});
  } else {
    copyToClipboard(url);
  }
}

export function BriefCard({ brief, index, onTagClick, searchQuery = '', onShowRelated, variant = 'grid', isFocused = false, isNew = false, isRead = false, onOpen }: BriefCardProps) {
  // Hide the summary when it merely repeats the title (common in HN items)
  const summary = brief.summary.trim() === brief.title.trim() ? '' : brief.summary;
  const [copied, setCopied] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  const openSource = () => {
    if (onOpen) {
      onOpen(brief);
    } else {
      window.open(brief.sourceUrl, '_blank', 'noopener,noreferrer');
    }
  };

  if (variant === 'list') {
    return (
      <article
        className={cn(
          'group animate-fade-in spotlight-card glass-panel relative flex items-center gap-3 overflow-hidden rounded-xl border border-border px-4 py-2.5 transition-all duration-200 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5',
          isFocused && 'border-primary ring-2 ring-primary/40',
          isRead && !isNew && 'opacity-75'
        )}
        style={{ animationDelay: `${index * 40}ms` }}
        tabIndex={0}
        onMouseMove={handleMouseMove}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openSource();
          }
        }}
        role="button"
        aria-label={`Open ${brief.title}`}
      >
        <span className={cn('inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium', getCategoryColor(brief.category))}>
          {brief.category}
        </span>
        <TrendingBadge isTrending={brief.isTrending} trendingScore={brief.trendingScore} size="sm" />
        {isNew && (
          <span className="inline-flex shrink-0 items-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
            New
          </span>
        )}
        <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary">
          <HighlightText text={brief.title} query={searchQuery} />
        </h3>
        <time className="hidden shrink-0 text-[11px] text-muted-foreground sm:block" dateTime={brief.publishedAt}>
          {formatRelativeTime(brief.publishedAt)}
        </time>
        <div className="flex shrink-0 items-center gap-0.5">
          {onShowRelated && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onShowRelated(brief);
              }}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label={`Show articles related to ${brief.title}`}
              title="Related articles"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <BookmarkButton brief={brief} size="sm" />
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        'group animate-fade-in spotlight-card glass-panel relative flex h-full flex-col overflow-hidden rounded-xl border border-border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5',
        isFocused && 'border-primary ring-2 ring-primary/40',
        isRead && !isNew && 'opacity-75'
      )}
      style={{ animationDelay: `${index * 50}ms` }}
      tabIndex={0}
      onMouseMove={handleMouseMove}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openSource();
        }
      }}
      role="button"
      aria-label={`Open ${brief.title}`}
    >
      {/* Meta row: category, trending, time — single line, no wrap */}
      <div className="mb-2.5 flex min-h-5 items-center gap-2">
        <span className={cn('inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium', getCategoryColor(brief.category))}>
          {brief.category}
        </span>
        <TrendingBadge isTrending={brief.isTrending} trendingScore={brief.trendingScore} size="sm" />
        {isNew && (
          <span className="inline-flex shrink-0 items-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
            New
          </span>
        )}
        <time className="ml-auto flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground" dateTime={brief.publishedAt}>
          <Clock className="h-3 w-3" aria-hidden="true" />
          {formatRelativeTime(brief.publishedAt)}
        </time>
      </div>

      {/* Title: fixed 2-line zone keeps every card the same height */}
      <h3 className="mb-1.5 line-clamp-2 min-h-10 text-[15px] font-semibold leading-5 text-foreground transition-colors group-hover:text-primary">
        <HighlightText text={brief.title} query={searchQuery} />
      </h3>

      {/* Summary: fixed 2-line zone; spacer keeps height when it duplicates the title */}
      {summary ? (
        <p className="mb-3 line-clamp-2 min-h-10 break-words text-[13px] leading-5 text-muted-foreground">
          <HighlightText text={summary} query={searchQuery} />
        </p>
      ) : (
        <div className="mb-3 min-h-10" aria-hidden="true" />
      )}

      {/* Tags: single row, clipped */}
      <div className="mb-3 flex min-h-6 flex-nowrap gap-1.5 overflow-hidden" aria-label="Tags">
        {brief.tags.slice(0, 3).map((tag) => (
          <button
            key={tag}
            onClick={(e) => {
              e.stopPropagation();
              onTagClick(tag);
            }}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-border bg-background/70 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
            aria-label={`Filter by tag: ${tag}`}
          >
            <Tag className="h-2.5 w-2.5" aria-hidden="true" />
            {tag}
          </button>
        ))}
        {brief.tags.length > 3 && (
          <span className="inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            +{brief.tags.length - 3}
          </span>
        )}
      </div>

      {/* Footer: pinned to bottom so actions align across cards */}
      <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-2.5">
        <a
          href={brief.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            if (onOpen) {
              e.preventDefault();
              onOpen(brief);
            }
          }}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Read
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
        <div className="flex items-center gap-0.5">
          {onShowRelated && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onShowRelated(brief);
              }}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label={`Show articles related to ${brief.title}`}
              title="Related articles"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              shareArticle(brief.title, brief.sourceUrl);
            }}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Share article"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              copyToClipboard(brief.sourceUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Copy link"
            title={copied ? 'Copied!' : 'Copy link'}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-500" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
          <BookmarkButton brief={brief} size="sm" />
        </div>
      </div>
    </article>
  );
}