import { ExternalLink, Tag, Clock, ArrowUpRight } from 'lucide-react';
import { cn, formatRelativeTime, getCategoryColor } from '../lib/utils';
import { TrendingBadge } from './TrendingBadge';
import type { FeaturedBrief } from '../types';

interface FeaturedCardProps {
  featured: FeaturedBrief;
}

export function FeaturedCard({ featured }: FeaturedCardProps) {
  // Hide the summary when it merely repeats the title
  const summary = featured.summary.trim() === featured.title.trim() ? '' : featured.summary;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6" aria-labelledby="featured-heading">
      <div className="grid gap-6 md:grid-cols-12">
        {/* Main Card */}
        <article className="col-span-12 md:col-span-8 animate-slide-up">
          <div className="gradient-ring spotlight-card glass-panel group relative overflow-hidden rounded-2xl border border-border p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/5">
            {/* Shimmer accent line across the top */}
            <div className="shimmer-line absolute inset-x-0 top-0 h-px bg-primary/20" aria-hidden="true" />

            {/* Category Badge */}
            <div className="mb-4 flex items-center gap-2">
              <span className={cn('inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-medium', getCategoryColor(featured.category))}>
                {featured.category}
              </span>
                          <TrendingBadge isTrending={featured.isTrending} trendingScore={featured.trendingScore} size="md" />
              <time className="ml-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground" dateTime={featured.publishedAt}>
                <Clock className="h-3 w-3" aria-hidden="true" />
                {formatRelativeTime(featured.publishedAt)}
              </time>
            </div>

            {/* Title */}
            <h2 id="featured-heading" className="mb-3 text-2xl font-bold text-foreground sm:text-3xl text-balance">
              {featured.title}
            </h2>

            {/* Summary */}
            {summary && (
              <p className="mb-4 text-lg text-muted-foreground leading-relaxed break-words">
                {summary}
              </p>
            )}

            {/* Why It Matters */}
            <div className="mb-4 rounded-lg bg-primary/5 p-4 border border-primary/10">
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Why It Matters</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{featured.whyItMatters}</p>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="mb-4 flex flex-wrap gap-2" aria-label="Tags">
              {featured.tags.map((tag) => (
                <button
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground hover:bg-accent hover:border-primary/50 transition-colors"
                  aria-label={`Filter by tag: ${tag}`}
                >
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  #{tag}
                </button>
              ))}
            </div>

            {/* Source Link */}
            <a
              href={featured.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              Read full article
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </article>

        {/* Sidebar - Quick Stats */}
        <aside className="col-span-12 md:col-span-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="sticky top-24 space-y-4">
            <div className="gradient-ring glass-panel rounded-xl border border-border p-5">
              <h3 className="mb-3 font-semibold text-foreground">Top Signal</h3>
              <p className="text-sm text-muted-foreground">
                This is the most significant development today, selected for its potential impact across the tech landscape.
              </p>
            </div>
            <div className="gradient-ring glass-panel rounded-xl border border-border p-5">
              <h3 className="mb-3 font-semibold text-foreground">How It Works</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  Bot fetches & curates sources
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  AI summarizes & categorizes
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  Commits data.json to repo
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  GitHub Pages auto-deploys
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}