import { Flame, GitBranch } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useGitHubContributions } from '../../hooks/useGitHubContributions';

/** GitHub contribution heatmap + current streak (public API, no token). */
export function GitHubHeatmapWidget({ username }: { username: string }) {
  const { data, loading, error } = useGitHubContributions(username);

  return (
    <section className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5" aria-labelledby="gh-heatmap-heading">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 id="gh-heatmap-heading" className="panel-title flex items-center gap-2 text-sm font-semibold text-foreground">
          <GitBranch className="h-4 w-4 text-primary" aria-hidden="true" />
          [ GITHUB_ACTIVITY ]
        </h3>
        {data && (
          <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-500">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {data.currentStreak} day streak
          </span>
        )}
      </header>

      {loading && <p className="text-sm text-muted-foreground" role="status">Loading contributions…</p>}
      {error && (
        <p className="text-sm text-muted-foreground">
          Contributions unavailable right now.{' '}
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            View on GitHub
          </a>
        </p>
      )}
      {data && (
        <>
          <div className="flex gap-[3px] overflow-x-auto pb-1" role="img" aria-label={`GitHub contributions: ${data.totalLastYear} in the last year, ${data.currentStreak} day current streak`}>
            {data.days.map(day => (
              <span
                key={day.date}
                title={`${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}
                className={cn(
                  'h-3.5 w-3.5 shrink-0 rounded-[3px]',
                  day.count === 0 && 'bg-border/60',
                  day.count > 0 && day.count < 4 && 'bg-primary/30',
                  day.count >= 4 && day.count < 8 && 'bg-primary/55',
                  day.count >= 8 && day.count < 12 && 'bg-primary/80',
                  day.count >= 12 && 'bg-primary neon-glow',
                )}
              />
            ))}
          </div>
          <p className="font-terminal mt-2 text-xs text-muted-foreground">
            {data.totalLastYear} contributions in the last year
          </p>
        </>
      )}
    </section>
  );
}
