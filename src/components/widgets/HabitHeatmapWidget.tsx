import { useState } from 'react';
import { CalendarDays, Plus, X, Flame } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useHabits, habitStreak, HABIT_COLORS } from '../../hooks/useHabits';
import { todayStr } from '../../hooks/useLocalStorageState';

const COLOR_CLASSES: Record<string, { on: string; off: string }> = {
  cyan: { on: 'bg-cyan-400', off: 'bg-cyan-400/15' },
  magenta: { on: 'bg-fuchsia-400', off: 'bg-fuchsia-400/15' },
  purple: { on: 'bg-purple-400', off: 'bg-purple-400/15' },
  green: { on: 'bg-green-400', off: 'bg-green-400/15' },
  amber: { on: 'bg-amber-400', off: 'bg-amber-400/15' },
  pink: { on: 'bg-pink-400', off: 'bg-pink-400/15' },
};

/** Last N local dates, oldest first. */
function lastNDays(n: number): string[] {
  const out: string[] = [];
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  for (let i = 0; i < n; i++) {
    out.push(todayStr(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

/** Habit tracker widget with GitHub-style heatmap + streaks. */
export function HabitHeatmapWidget() {
  const { habits, addHabit, removeHabit, toggleToday } = useHabits();
  const [name, setName] = useState('');
  const [colorIdx, setColorIdx] = useState(0);
  const days = lastNDays(35);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addHabit(name, HABIT_COLORS[colorIdx]);
    setName('');
    setColorIdx(i => (i + 1) % HABIT_COLORS.length);
  };

  return (
    <section className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5" aria-labelledby="habits-heading">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 id="habits-heading" className="panel-title flex items-center gap-2 text-sm font-semibold text-foreground">
          <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
          [ HABIT_TRACKER ]
        </h3>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
        <label htmlFor="new-habit" className="sr-only">Add a habit</label>
        <input
          id="new-habit"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a habit…"
          className="min-w-0 flex-1 basis-32 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          autoComplete="off"
        />
        <div className="flex shrink-0 items-center gap-1" role="radiogroup" aria-label="Habit color">
          {HABIT_COLORS.map((c, i) => (
            <button
              key={c}
              type="button"
              onClick={() => setColorIdx(i)}
              className={cn('h-5 w-5 rounded-full border-2 transition-transform', COLOR_CLASSES[c].on, i === colorIdx ? 'scale-110 border-foreground' : 'border-transparent')}
              aria-label={`Color ${c}`}
              aria-pressed={i === colorIdx}
            />
          ))}
        </div>
        <button
          type="submit"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          aria-label="Add habit"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {habits.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No habits yet — add one like "Read 20 minutes".</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {habits.map(habit => {
            const colors = COLOR_CLASSES[habit.color] ?? COLOR_CLASSES.cyan;
            const streak = habitStreak(habit);
            const doneToday = Boolean(habit.done[todayStr()]);
            return (
              <li key={habit.id} className="group">
                <div className="mb-1.5 flex items-center gap-2">
                  <button
                    onClick={() => toggleToday(habit.id)}
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors',
                      doneToday ? `${colors.on} border-transparent` : 'border-border hover:border-primary'
                    )}
                    aria-label={doneToday ? `Mark "${habit.name}" as not done today` : `Mark "${habit.name}" as done today`}
                  >
                    {doneToday && (
                      <svg viewBox="0 0 12 12" className="h-3 w-3 text-black" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M2 6l2.5 2.5L10 3" />
                      </svg>
                    )}
                  </button>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{habit.name}</span>
                  {streak > 0 && (
                    <span className="flex shrink-0 items-center gap-0.5 font-terminal text-[10px] text-amber-500">
                      <Flame className="h-3 w-3" aria-hidden="true" />
                      {streak}
                    </span>
                  )}
                  <button
                    onClick={() => removeHabit(habit.id)}
                    className="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                    aria-label={`Remove habit: ${habit.name}`}
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex gap-[3px] pl-7" role="img" aria-label={`${habit.name}: ${Object.keys(habit.done).length} days completed`}>
                  {days.map(d => (
                    <span
                      key={d}
                      title={`${d}: ${habit.done[d] ? 'done' : 'missed'}`}
                      className={cn('h-3 w-3 rounded-[3px]', habit.done[d] ? colors.on : 'bg-border/60')}
                    />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
