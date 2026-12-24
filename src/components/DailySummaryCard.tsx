import { Newspaper, ExternalLink, Archive } from 'lucide-react';
import type { DailySummary } from '../types';

interface DailySummaryCardProps {
  summary: DailySummary;
}

/**
 * Bot-generated daily AI trending news summary. A new summary is generated
 * each day; yesterday's automatically becomes browsable in the Archive view
 * (every data.json commit is a snapshot there).
 */
export function DailySummaryCard({ summary }: DailySummaryCardProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6" aria-labelledby="daily-summary-heading">
      <div className="gradient-ring spotlight-card glass-panel relative overflow-hidden rounded-2xl p-6">
        <div className="shimmer-line absolute inset-x-0 top-0 h-px bg-primary/20" aria-hidden="true" />

        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="daily-summary-heading" className="font-cyber neon-glow terminal-cursor flex items-center gap-2 text-xl font-bold text-foreground">
            <Newspaper className="h-5 w-5 text-primary" aria-hidden="true" />
            {summary.title}
          </h2>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            Updated daily — previous summaries live in the Archive
          </p>
        </header>

        {summary.items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No AI trending news in the last 24 hours. Check back tomorrow.
          </p>
        ) : (
          <ol className="space-y-3">
            {summary.items.map((item, i) => (
              <li
                key={item.url}
                className="rounded-lg border border-border/60 bg-background/50 p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-foreground">{item.headline}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      Read the source
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <span className="ml-3 text-[11px] text-muted-foreground">{item.source}</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
