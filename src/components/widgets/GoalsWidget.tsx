import { useState } from 'react';
import { Target, Plus, X, Flame } from 'lucide-react';
import { useGoals } from '../../hooks/useGoals';

/** Daily goals widget: check off tasks, streak counter, resets each day. */
export function GoalsWidget() {
  const { goals, streak, done, total, addGoal, toggleGoal, removeGoal } = useGoals();
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addGoal(input);
    setInput('');
  };

  return (
    <section className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5" aria-labelledby="goals-heading">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 id="goals-heading" className="panel-title flex items-center gap-2 text-sm font-semibold text-foreground">
          <Target className="h-4 w-4 text-primary" aria-hidden="true" />
          [ DAILY_GOALS ]
        </h3>
        {streak > 0 && (
          <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-500">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {streak} day streak
          </span>
        )}
      </header>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor="new-goal" className="sr-only">Add a goal for today</label>
        <input
          id="new-goal"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a goal for today…"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          autoComplete="off"
        />
        <button
          type="submit"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          aria-label="Add goal"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      {total > 0 && (
        <p className="mt-3 font-terminal text-xs text-muted-foreground">
          {done}/{total} complete
        </p>
      )}

      {goals.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No goals yet — what are you doing today?</p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {goals.map(goal => (
            <li key={goal.id} className="group flex items-center gap-2 rounded-lg border border-border/50 bg-background/50 px-3 py-2">
              <button
                onClick={() => toggleGoal(goal.id)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                  goal.done
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border hover:border-primary'
                }`}
                aria-label={goal.done ? `Mark "${goal.text}" as not done` : `Mark "${goal.text}" as done`}
              >
                {goal.done && (
                  <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M2 6l2.5 2.5L10 3" />
                  </svg>
                )}
              </button>
              <span className={`min-w-0 flex-1 truncate text-sm ${goal.done ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                {goal.text}
              </span>
              <button
                onClick={() => removeGoal(goal.id)}
                className="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-foreground group-hover:opacity-100"
                aria-label={`Remove goal: ${goal.text}`}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
