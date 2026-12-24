import { FileText, BookOpen, GitBranch, Wrench, TrendingUp } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Stats } from '../types';

interface StatsBarProps {
  stats: Stats;
}

const statItems = [
  { key: 'totalBriefs', label: 'Total Briefs', icon: FileText, color: 'text-primary', glow: 'bg-primary' },
  { key: 'researchPapers', label: 'Research Papers', icon: BookOpen, color: 'text-purple-500', glow: 'bg-purple-500' },
  { key: 'openSourceReleases', label: 'Open-Source Releases', icon: GitBranch, color: 'text-green-500', glow: 'bg-green-500' },
  { key: 'actionableTools', label: 'Actionable Tools', icon: Wrench, color: 'text-pink-500', glow: 'bg-pink-500' },
] as const;

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="border-b border-border/50 bg-transparent">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {statItems.map(({ key, label, icon: Icon, color, glow }, i) => (
            <div
              key={key}
              className="hud-corners gradient-ring spotlight-card glass-panel group relative flex items-center gap-3 rounded-xl p-4 transition-transform duration-200 hover:-translate-y-0.5"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="relative">
                <div className={cn('absolute inset-0 rounded-lg opacity-20 blur-md transition-opacity group-hover:opacity-40', glow)} aria-hidden="true" />
                <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-background/60">
                  <Icon className={cn('h-5 w-5', color)} aria-hidden="true" />
                </div>
              </div>
              <div className="min-w-0">
                <p className="animate-count-in text-2xl font-bold tabular-nums text-foreground">
                  {stats[key as keyof Stats]}
                </p>
                <p className="truncate text-xs text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Live counters update on each data.json commit</span>
        </div>
      </div>
    </div>
  );
}