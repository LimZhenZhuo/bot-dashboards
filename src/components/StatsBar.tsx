import { FileText, BookOpen, GitBranch, Wrench, TrendingUp } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Stats } from '../types';

interface StatsBarProps {
  stats: Stats;
}

const statItems = [
  { key: 'totalBriefs', label: 'Total Briefs', icon: FileText, color: 'text-primary' },
  { key: 'researchPapers', label: 'Research Papers', icon: BookOpen, color: 'text-purple-500' },
  { key: 'openSourceReleases', label: 'Open-Source Releases', icon: GitBranch, color: 'text-green-500' },
  { key: 'actionableTools', label: 'Actionable Tools', icon: Wrench, color: 'text-pink-500' },
] as const;

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="border-b border-border/50 bg-background/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            {statItems.map(({ key, label, icon: Icon, color }) => (
              <div key={key} className="flex items-center gap-2">
                <Icon className={cn('h-5 w-5', color)} aria-hidden="true" />
                <div>
                  <p className="text-2xl font-bold tabular-nums text-foreground">
                    {stats[key as keyof Stats]}
                  </p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            <span>Live counters update on each data.json commit</span>
          </div>
        </div>
      </div>
    </div>
  );
}