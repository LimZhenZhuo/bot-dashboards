import { useState } from 'react';
import { Globe2, Plus, X } from 'lucide-react';
import { useWorldClocks } from '../../hooks/useWorldClocks';

/** World clocks widget: multiple time zones, ticking every second. */
export function WorldClocksWidget() {
  const { clocks, now, addClock, removeClock } = useWorldClocks();

  const fmt = (tz: string) => {
    try {
      return now.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return '--:--:--';
    }
  };

  return (
    <section className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5" aria-labelledby="worldclocks-heading">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 id="worldclocks-heading" className="panel-title flex items-center gap-2 text-sm font-semibold text-foreground">
          <Globe2 className="h-4 w-4 text-primary" aria-hidden="true" />
          [ WORLD_CLOCKS ]
        </h3>
      </header>

      <ul className="space-y-1.5">
        {clocks.map(clock => (
          <li key={clock.id} className="group flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-background/50 px-3 py-2">
            <span className="min-w-0 truncate text-sm text-foreground">{clock.label}</span>
            <div className="flex shrink-0 items-center gap-2">
              <time className="font-terminal text-sm tabular-nums text-primary">{fmt(clock.timeZone)}</time>
              <button
                onClick={() => removeClock(clock.id)}
                className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                aria-label={`Remove clock: ${clock.label}`}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <AddClockForm onAdd={addClock} />
    </section>
  );
}

const COMMON_ZONES = [
  'Asia/Kuala_Lumpur', 'UTC', 'America/Los_Angeles', 'America/New_York',
  'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Singapore',
  'Australia/Sydney', 'Asia/Shanghai',
];

function AddClockForm({ onAdd }: { onAdd: (label: string, tz: string) => void }) {
  const [label, setLabel] = useState('');
  const [tz, setTz] = useState(COMMON_ZONES[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(label, tz);
    setLabel('');
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex flex-wrap items-center gap-2">
      <label htmlFor="clock-label" className="sr-only">Clock label</label>
      <input
        id="clock-label"
        type="text"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="City name…"
        className="min-w-0 flex-1 basis-24 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        autoComplete="off"
      />
      <label htmlFor="clock-tz" className="sr-only">Time zone</label>
      <select
        id="clock-tz"
        value={tz}
        onChange={(e) => setTz(e.target.value)}
        className="w-40 shrink-0 rounded-lg border border-border bg-background px-2 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
      >
        {COMMON_ZONES.map(z => <option key={z} value={z}>{z}</option>)}
      </select>
      <button
        type="submit"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
        aria-label="Add clock"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
