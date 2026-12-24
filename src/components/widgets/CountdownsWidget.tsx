import { useState } from 'react';
import { Hourglass, Plus, X } from 'lucide-react';
import { useCountdowns, COUNTDOWN_COLORS } from '../../hooks/useCountdowns';
import { cn } from '../../lib/utils';

const COLOR_CLASSES: Record<string, string> = {
  cyan: 'text-cyan-400',
  magenta: 'text-fuchsia-400',
  purple: 'text-purple-400',
  green: 'text-green-400',
  amber: 'text-amber-400',
  pink: 'text-pink-400',
};

/** Days remaining for each countdown, rounded to whole days. */
function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** Countdowns widget: days until deadlines, releases, events. */
export function CountdownsWidget() {
  const { countdowns, addCountdown, removeCountdown } = useCountdowns();
  const [label, setLabel] = useState('');
  const [date, setDate] = useState('');
  const [colorIdx, setColorIdx] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCountdown(label, date, COUNTDOWN_COLORS[colorIdx]);
    setLabel('');
    setDate('');
    setColorIdx(i => (i + 1) % COUNTDOWN_COLORS.length);
  };

  const sorted = [...countdowns].sort((a, b) => daysUntil(a.date) - daysUntil(b.date));

  return (
    <section className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5" aria-labelledby="countdowns-heading">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 id="countdowns-heading" className="panel-title flex items-center gap-2 text-sm font-semibold text-foreground">
          <Hourglass className="h-4 w-4 text-primary" aria-hidden="true" />
          [ COUNTDOWNS ]
        </h3>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
        <label htmlFor="countdown-label" className="sr-only">Countdown label</label>
        <input
          id="countdown-label"
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Event name…"
          className="min-w-0 flex-1 basis-32 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          autoComplete="off"
        />
        <label htmlFor="countdown-date" className="sr-only">Countdown date</label>
        <input
          id="countdown-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-32 shrink-0 rounded-lg border border-border bg-background px-2 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <div className="flex shrink-0 items-center gap-1" role="radiogroup" aria-label="Countdown color">
          {COUNTDOWN_COLORS.map((c, i) => (
            <button
              key={c}
              type="button"
              onClick={() => setColorIdx(i)}
              className={cn('h-4 w-4 rounded-full border-2 transition-transform', COLOR_CLASSES[c], i === colorIdx ? 'scale-110 border-foreground' : 'border-transparent')}
              aria-label={`Color ${c}`}
              aria-pressed={i === colorIdx}
            />
          ))}
        </div>
        <button
          type="submit"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          aria-label="Add countdown"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {sorted.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No countdowns — add deadlines, releases, or events.</p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {sorted.map(c => {
            const days = daysUntil(c.date);
            const color = COLOR_CLASSES[c.color] ?? COLOR_CLASSES.cyan;
            return (
              <li key={c.id} className="group flex items-center gap-3 rounded-lg border border-border/50 bg-background/50 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{c.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(c.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <span className={cn('font-terminal shrink-0 text-lg font-bold tabular-nums', color)}>
                  {days === 0 ? 'TODAY' : days > 0 ? `${days}d` : 'PAST'}
                </span>
                <button
                  onClick={() => removeCountdown(c.id)}
                  className="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                  aria-label={`Remove countdown: ${c.label}`}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
