import { useState, useEffect, useCallback } from 'react';
import { History, RefreshCw, ExternalLink, Clock } from 'lucide-react';
import { cn, formatRelativeTime } from '../lib/utils';
import type { DashboardData } from '../types';

interface ArchiveViewProps {
  onOpenBrief: (url: string) => void;
}

interface CommitEntry {
  sha: string;
  date: string;
  message: string;
}

const REPO_API = 'https://api.github.com/repos/LimZhenZhuo/bot-dashboards';

export function ArchiveView({ onOpenBrief }: ArchiveViewProps) {
  const [commits, setCommits] = useState<CommitEntry[]>([]);
  const [selected, setSelected] = useState<CommitEntry | null>(null);
  const [snapshot, setSnapshot] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingSnapshot, setLoadingSnapshot] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCommits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${REPO_API}/commits?path=public/data.json&per_page=30`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setCommits(data.map((c: { sha: string; commit: { message: string; author: { date: string } } }) => ({
        sha: c.sha,
        date: c.commit.author.date,
        message: c.commit.message.split('\n')[0],
      })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load archive');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCommits();
  }, [loadCommits]);

  const loadSnapshot = useCallback(async (commit: CommitEntry) => {
    setSelected(commit);
    setLoadingSnapshot(true);
    setSnapshot(null);
    try {
      const res = await fetch(`${REPO_API}/contents/public/data.json?ref=${commit.sha}`, {
        headers: { Accept: 'application/vnd.github.raw' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setSnapshot(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load snapshot');
    } finally {
      setLoadingSnapshot(false);
    }
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" aria-labelledby="archive-heading">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="archive-heading" className="flex items-center gap-2 text-xl font-semibold text-foreground">
          <History className="h-5 w-5 text-primary" aria-hidden="true" />
          Archive
        </h2>
        <button
          onClick={loadCommits}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent"
          aria-label="Refresh archive list"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Commit list */}
        <div className="glass-panel rounded-xl border border-border lg:col-span-1">
          <h3 className="border-b border-border px-4 py-3 text-sm font-semibold text-foreground">Snapshots</h3>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-skeleton h-9 rounded-lg bg-muted" />
              ))}
            </div>
          ) : (
            <ul className="max-h-96 overflow-y-auto p-2">
              {commits.map(c => (
                <li key={c.sha}>
                  <button
                    onClick={() => loadSnapshot(c)}
                    className={cn(
                      'w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-accent',
                      selected?.sha === c.sha && 'bg-accent'
                    )}
                    aria-pressed={selected?.sha === c.sha}
                  >
                    <p className="truncate text-xs font-medium text-foreground">{c.message}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {formatRelativeTime(c.date)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Snapshot detail */}
        <div className="glass-panel rounded-xl border border-border p-4 lg:col-span-2">
          {!selected ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              Select a snapshot to view the digest as it appeared then.
            </p>
          ) : loadingSnapshot ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-skeleton h-16 rounded-lg bg-muted" />
              ))}
            </div>
          ) : snapshot ? (
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{snapshot.featured.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {snapshot.briefs.length} briefs · updated {new Date(snapshot.meta.lastUpdated).toLocaleString()}
                  </p>
                </div>
                <a
                  href={`https://github.com/LimZhenZhuo/bot-dashboards/tree/${selected.sha}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  View commit
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
              <ul className="max-h-80 space-y-2 overflow-y-auto">
                {snapshot.briefs.map(b => (
                  <li key={b.id}>
                    <button
                      onClick={() => onOpenBrief(b.sourceUrl)}
                      className="w-full rounded-lg border border-border bg-background/60 p-2.5 text-left transition-colors hover:border-primary/40 hover:bg-accent"
                    >
                      <p className="line-clamp-1 text-sm font-medium text-foreground">{b.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {b.category} · {formatRelativeTime(b.publishedAt)}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-muted-foreground">Failed to load snapshot.</p>
          )}
        </div>
      </div>
    </section>
  );
}
