import { Play, Pause, RotateCcw, SkipForward, Timer } from 'lucide-react';
import { cn } from '../../lib/utils';
import { usePomodoro } from '../../hooks/usePomodoro';

function fmt(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Focus timer widget: 25/5 pomodoro with session log. */
export function PomodoroWidget() {
  const {
    phase, secondsLeft, running, sessionsToday,
    focusMin, breakMin, start, pause, reset, skip, setFocusMin, setBreakMin,
  } = usePomodoro();

  const totalSec = phase === 'break' ? breakMin * 60 : focusMin * 60;
  const pct = totalSec > 0 ? ((totalSec - secondsLeft) / totalSec) * 100 : 0;

  return (
    <section className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5" aria-labelledby="pomodoro-heading">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 id="pomodoro-heading" className="panel-title flex items-center gap-2 text-sm font-semibold text-foreground">
          <Timer className="h-4 w-4 text-primary" aria-hidden="true" />
          [ FOCUS_TIMER ]
        </h3>
        <span className="font-terminal text-xs text-muted-foreground">{sessionsToday} today</span>
      </header>

      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <svg viewBox="0 0 100 100" className="h-36 w-36 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" className="text-border" />
            <circle
              cx="50" cy="50" r="45" fill="none" strokeWidth="6" strokeLinecap="round"
              stroke="currentColor"
              className={cn('transition-all duration-500', phase === 'break' ? 'text-green-500' : 'text-primary')}
              strokeDasharray={`${(pct / 100) * 283} 283`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <time className="font-terminal neon-glow text-3xl font-bold tabular-nums text-foreground">
              {fmt(secondsLeft)}
            </time>
            <span className={cn('font-terminal mt-1 text-[10px] uppercase tracking-widest', phase === 'break' ? 'text-green-500' : 'text-primary')}>
              {phase === 'idle' ? 'READY' : phase === 'focus' ? 'FOCUS' : 'BREAK'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {phase === 'idle' ? (
            <button
              onClick={start}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Start
            </button>
          ) : (
            <>
              <button
                onClick={running ? pause : start}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                {running ? 'Pause' : 'Resume'}
              </button>
              <button
                onClick={skip}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-accent"
                aria-label="Skip to next phase"
                title="Skip to next phase"
              >
                <SkipForward className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
          <button
            onClick={reset}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-accent"
            aria-label="Reset timer"
            title="Reset"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-3 font-terminal text-xs text-muted-foreground">
          <label className="flex items-center gap-1">
            <span>focus</span>
            <input
              type="number" min={1} max={90} value={focusMin}
              onChange={(e) => setFocusMin(Math.max(1, Math.min(90, Number(e.target.value) || 1)))}
              className="w-12 rounded border border-border bg-background px-1 py-0.5 text-center text-foreground"
              aria-label="Focus minutes"
            />
          </label>
          <label className="flex items-center gap-1">
            <span>break</span>
            <input
              type="number" min={1} max={60} value={breakMin}
              onChange={(e) => setBreakMin(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
              className="w-12 rounded border border-border bg-background px-1 py-0.5 text-center text-foreground"
              aria-label="Break minutes"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
