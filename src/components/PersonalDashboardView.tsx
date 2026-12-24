import { useState, useEffect, useRef } from 'react';
import {
  GitBranch, Link2, Trophy, Plus, X, Star, Users, BookOpen, Sparkles, Clock,
  DatabaseBackup, Download, Upload, CheckCircle2, AlertCircle,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { PROFILE } from '../data/profile';
import { useGitHubProfile } from '../hooks/useGitHubProfile';
import { useLearnings } from '../hooks/useLearnings';
import { exportPersonalData, importPersonalData } from '../lib/personalData';
import { GoalsWidget } from './widgets/GoalsWidget';
import { PomodoroWidget } from './widgets/PomodoroWidget';
import { HabitHeatmapWidget } from './widgets/HabitHeatmapWidget';
import { GitHubHeatmapWidget } from './widgets/GitHubHeatmapWidget';
import { WeatherWidget } from './widgets/WeatherWidget';
import { CountdownsWidget } from './widgets/CountdownsWidget';
import { WorldClocksWidget } from './widgets/WorldClocksWidget';
import type { Brief, Stats, TopTool } from '../types';

interface PersonalDashboardViewProps {
  briefs: Brief[];
  stats: Stats;
  topTools: TopTool[];
}

function greetingFor(hour: number): string {
  if (hour < 5) return 'Burning the midnight oil';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 22) return 'Good evening';
  return 'Good night';
}

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function StatTile({ icon: Icon, label, value, color }: {
  icon: typeof Star;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="gradient-ring spotlight-card glass-panel flex items-center gap-3 rounded-xl p-4">
      <div className="relative">
        <div className={cn('absolute inset-0 rounded-lg opacity-20 blur-md', color)} aria-hidden="true" />
        <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-background/60">
          <Icon className={cn('h-5 w-5', color)} aria-hidden="true" />
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function PersonalDashboardView({ briefs, stats, topTools }: PersonalDashboardViewProps) {
  const now = useClock();
  const { profile, loading: ghLoading, error: ghError } = useGitHubProfile(PROFILE.githubUsername);
  const { learnings, addLearning, removeLearning } = useLearnings();
  const [input, setInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupStatus, setBackupStatus] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null);

  const dateStr = now.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addLearning(input);
    setInput('');
  };

  const handleExport = () => {
    const backup = exportPersonalData();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dashboard-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupStatus({ kind: 'ok', message: `Backup downloaded (${Object.keys(backup.data).length} data keys).` });
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const { imported } = importPersonalData(String(reader.result));
        setBackupStatus({ kind: 'ok', message: `Restored ${imported.length} data key${imported.length !== 1 ? 's' : ''}. Reloading…` });
        setTimeout(() => window.location.reload(), 800);
      } catch (err) {
        setBackupStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Import failed' });
      }
    };
    reader.onerror = () => setBackupStatus({ kind: 'error', message: 'Could not read the selected file' });
    reader.readAsText(file);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6" aria-labelledby="personal-heading">
      {/* Greeting & clock */}
      <div className="gradient-ring spotlight-card glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="shimmer-line absolute inset-x-0 top-0 h-px bg-primary/20" aria-hidden="true" />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {greetingFor(now.getHours())}
            </p>
            <h2 id="personal-heading" className="font-cyber neon-glow terminal-cursor mt-1 text-3xl font-bold text-foreground sm:text-4xl">
              {PROFILE.displayName}
            </h2>
            <p className="font-terminal mt-1 text-sm text-muted-foreground">{PROFILE.role}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{PROFILE.bio}</p>
          </div>
          <div className="shrink-0 text-right">
            <time className="block text-4xl font-bold tabular-nums text-foreground sm:text-5xl" dateTime={now.toISOString()}>
              {timeStr}
            </time>
            <p className="mt-1 text-sm text-muted-foreground">{dateStr}</p>
          </div>
  	</div>
      </div>

      {/* Personal widgets */}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">My Day</h3>
        <div className="grid min-w-0 gap-4 lg:grid-cols-3">
          <GoalsWidget />
          <PomodoroWidget />
          <WeatherWidget />
          <HabitHeatmapWidget />
          <CountdownsWidget />
          <WorldClocksWidget />
        </div>
      </div>

      {/* GitHub profile stats */}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">GitHub</h3>
        {ghError ? (
          <div className="glass-panel rounded-xl border border-border p-4 text-sm text-muted-foreground">
            GitHub stats unavailable right now.{' '}
            <a href={`https://github.com/${PROFILE.githubUsername}`} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
              View profile on GitHub
            </a>
          </div>
        ) : (
          <div className="gradient-ring spotlight-card glass-panel flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
            {profile ? (
              <img
                src={profile.avatarUrl}
                alt={`${profile.name ?? profile.login} avatar`}
                className="h-16 w-16 shrink-0 rounded-full border border-border"
              />
            ) : (
              <div className="h-16 w-16 shrink-0 animate-pulse rounded-full bg-accent" aria-label="Loading GitHub profile" />
            )}
            <div className="min-w-0 flex-1">
              {profile ? (
                <>
                  <a
                    href={profile.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-lg font-semibold text-foreground hover:text-primary"
                  >
                    <GitBranch className="h-5 w-5" aria-hidden="true" />
                    {profile.name ?? profile.login}
                  </a>
                  {profile.bio && <p className="mt-1 text-sm text-muted-foreground">{profile.bio}</p>}
                </>
              ) : ghLoading ? (
                <p className="text-sm text-muted-foreground" role="status">Loading GitHub stats…</p>
              ) : null}
            </div>
            <div className="grid shrink-0 grid-cols-3 gap-3">
              <StatTile icon={BookOpen} label="Repos" value={profile?.publicRepos ?? '—'} color="text-primary" />
              <StatTile icon={Users} label="Followers" value={profile?.followers ?? '—'} color="text-purple-500" />
              <StatTile icon={Star} label="Following" value={profile?.following ?? '—'} color="text-green-500" />
            </div>
          </div>
        )}
        {/* Real contribution heatmap + streak — independent of the profile
            fetch so it renders even when the profile API is rate-limited */}
        <div className="mt-4">
          <GitHubHeatmapWidget username={PROFILE.githubUsername} />
        </div>
      </div>

      {/* Dashboard summary */}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Dashboard</h3>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile icon={BookOpen} label="Briefs tracked" value={stats.totalBriefs} color="text-primary" />
          <StatTile icon={Trophy} label="Tools tracked" value={topTools.length} color="text-pink-500" />
          <StatTile icon={Sparkles} label="Learnings logged" value={learnings.length} color="text-amber-500" />
          <StatTile icon={Clock} label="Last updated" value={new Date(briefs[0]?.publishedAt ?? Date.now()).getFullYear()} color="text-green-500" />
        </div>
      </div>

      {/* Quick links */}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Quick Links</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PROFILE.quickLinks.map(link => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="gradient-ring spotlight-card glass-panel group rounded-xl p-4 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground group-hover:text-primary">{link.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{link.description}</p>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Achievements: things learned */}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Achievements — Things I've Learned</h3>
        <div className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <label htmlFor="new-learning" className="sr-only">Log something you learned</label>
            <input
              id="new-learning"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Log something you learned…"
              className="flex-1 rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              autoComplete="off"
            />
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </button>
          </form>
          {learnings.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Nothing logged yet — add your first learning above, e.g. "Learned how MCP servers work".
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {learnings.map(learning => (
                <li
                  key={learning.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-border/50 bg-background/50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{learning.text}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {new Date(learning.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  <button
                    onClick={() => removeLearning(learning.id)}
                    className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    aria-label={`Remove learning: ${learning.text}`}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Backup & restore personal data */}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Backup & Restore</h3>
        <div className="gradient-ring spotlight-card glass-panel scroll-mt-24 rounded-2xl p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                <DatabaseBackup className="h-4 w-4 text-primary" aria-hidden="true" />
                Your data lives in this browser
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Bookmarks, learnings, read/unread history, filter presets and preferences are stored
                locally. Export a backup file to keep them safe, or restore from one to move them
                to another browser or device.
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={handleExport}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Export
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/70 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Restore
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label="Restore from backup file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImportFile(file);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
          {backupStatus && (
            <p
              role="status"
              className={cn(
                'mt-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-sm',
                backupStatus.kind === 'ok'
                  ? 'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400'
                  : 'border-destructive/30 bg-destructive/10 text-destructive'
              )}
            >
              {backupStatus.kind === 'ok'
                ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                : <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {backupStatus.message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
