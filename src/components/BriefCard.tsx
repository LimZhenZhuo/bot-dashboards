import { ExternalLink, Tag, Clock, BookOpen, GitBranch, Wrench, TrendingUp, Zap, FileText, Share2, Copy, Clock as ClockIcon } from 'lucide-react';
import { cn, formatRelativeTime, getCategoryColor } from '../lib/utils';
import { BookmarkButton } from './BookmarkButton';
import { TrendingBadge } from './TrendingBadge';
import type { Brief } from '../types';

interface BriefCardProps {
  brief: Brief;
  index: number;
  onTagClick: (tag: string) => void;
}

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'AI & Models': Zap,
  'Research Papers': BookOpen,
  'Open-Source & Dev': GitBranch,
  'Benchmarks & Infra': TrendingUp,
  'Actionable Tools': Wrench,
};

function calculateReadingTime(text: string): number {
  const wordsPerMinute = 200;
  const words = text.split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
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

export function BriefCard({ brief, index, onTagClick }: BriefCardProps) {
  const CategoryIcon = categoryIcons[brief.category] || FileText;
  const readingTime = calculateReadingTime(brief.summary + ' ' + brief.title);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <article
      className="group animate-fade-in spotlight-card glass-panel relative overflow-hidden rounded-xl border border-border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
      style={{ animationDelay: `${index * 50}ms` }}
      tabIndex={0}
      onMouseMove={handleMouseMove}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.open(brief.sourceUrl, '_blank', 'noopener,noreferrer');
        }
      }}
      role="button"
      aria-label={`Open ${brief.title}`}
    >
      <div className="flex items-start gap-4">
        {/* Category Icon */}
        <div className="relative shrink-0" aria-hidden="true">
          <div className="absolute inset-0 rounded-lg bg-primary/20 opacity-0 blur-md transition-opacity duration-200 group-hover:opacity-100" />
          <div className="relative flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-110">
            <CategoryIcon className="h-6 w-6" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header: Category & Time */}
          <div className="mb-2 flex items-center gap-3">
            <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium', getCategoryColor(brief.category))}>
              {brief.category}
            </span>
                      <TrendingBadge isTrending={brief.isTrending} trendingScore={brief.trendingScore} size="sm" />
            <time className="text-xs text-muted-foreground" dateTime={brief.publishedAt}>
              <Clock className="h-3 w-3 inline-block align-middle mr-1" />
              {formatRelativeTime(brief.publishedAt)}
            </time>
            {/* Reading Time */}
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <ClockIcon className="h-3 w-3" />
              {readingTime} min read
            </span>
          </div>

          {/* Title */}
          <h3 className="mb-2 text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {brief.title}
          </h3>

          {/* Summary */}
          <p className="mb-3 text-sm text-muted-foreground leading-relaxed line-clamp-3">
            {brief.summary}
          </p>

          {/* Tags */}
          <div className="mb-3 flex flex-wrap gap-1.5" role="list" aria-label="Tags">
            {brief.tags.slice(0, 5).map((tag) => (
              <button
                key={tag}
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick(tag);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground hover:bg-accent hover:border-primary/50 transition-colors"
                aria-label={`Filter by tag: ${tag}`}
              >
                <Tag className="h-2.5 w-2.5" />
                #{tag}
              </button>
            ))}
            {brief.tags.length > 5 && (
              <span className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                +{brief.tags.length - 5} more
              </span>
            )}
          </div>

          {/* Actions: Read more, Share, Copy Link, Bookmark */}
          <div className="flex items-center gap-2">
            <a
              href={brief.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Read more
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                shareArticle(brief.title, brief.sourceUrl);
              }}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              aria-label="Share article"
            >
              <Share2 className="h-4 w-4" />
            </button>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                copyToClipboard(brief.sourceUrl);
              }}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              aria-label="Copy link"
            >
              <Copy className="h-4 w-4" />
            </button>
            
            <BookmarkButton brief={brief} size="md" />
          </div>
        </div>
      </div>
    </article>
  );
}