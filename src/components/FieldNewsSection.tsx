import { ExternalLink, Building2 } from 'lucide-react';
import type { FieldNewsItem } from '../types';

interface FieldNewsSectionProps {
  items: FieldNewsItem[];
}

/** AI usage news across industry fields — one story per field, with the
 *  article summary written on the page and the source link underneath. */
export function FieldNewsSection({ items }: FieldNewsSectionProps) {
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6" aria-labelledby="field-news-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="field-news-heading" className="font-cyber neon-glow flex items-center gap-2 text-xl font-bold text-foreground">
          <Building2 className="h-5 w-5 text-primary" aria-hidden="true" />
          AI in Different Fields
        </h2>
        <p className="text-xs text-muted-foreground">
          How AI is being used across industries right now
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map(item => (
          <article
            key={item.field}
            className="hud-corners glitch-hover gradient-ring spotlight-card glass-panel flex flex-col rounded-xl p-5"
          >
            <header className="mb-2">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {item.label}
              </span>
            </header>
            <h3 className="text-sm font-semibold leading-snug text-foreground">{item.headline}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
            <footer className="mt-3 flex items-center gap-2 border-t border-border/50 pt-3">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Read the source
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <span className="text-[11px] text-muted-foreground">{item.source}</span>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
