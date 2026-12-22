import { useMemo } from 'react';
import { TrendingUp, Tag } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Brief, Stats } from '../types';

interface AnalyticsViewProps {
  briefs: Brief[];
  stats: Stats;
}

const CATEGORY_COLORS: Record<string, string> = {
  'AI & Models': '#38bdf8',
  'Research Papers': '#c084fc',
  'Open-Source & Dev': '#4ade80',
  'Benchmarks & Infra': '#fb923c',
  'Tech News': '#fbbf24',
  'Developer Articles': '#34d399',
  'Security': '#f87171',
  'Actionable Tools': '#f472b6',
};

function polar(cx: number, cy: number, r: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function Donut({ segments }: { segments: Array<{ label: string; value: number }> }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let angle = 0;
  const arcs = segments.map(seg => {
    const sweep = (seg.value / total) * 360;
    const [x1, y1] = polar(60, 60, 48, angle);
    const [x2, y2] = polar(60, 60, 48, angle + sweep);
    const large = sweep > 180 ? 1 : 0;
    const d = `M ${x1} ${y1} A 48 48 0 ${large} 1 ${x2} ${y2}`;
    angle += sweep;
    return { d, color: CATEGORY_COLORS[seg.label] ?? '#94a3b8', label: seg.label, value: seg.value };
  });

  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 120 120" className="h-36 w-36 shrink-0" role="img" aria-label="Category distribution donut chart">
        <circle cx="60" cy="60" r="48" fill="none" stroke="var(--color-muted)" strokeWidth="14" />
        {arcs.map(a => (
          <path key={a.label} d={a.d} fill="none" stroke={a.color} strokeWidth="14" strokeLinecap="butt" />
        ))}
        <text x="60" y="57" textAnchor="middle" className="fill-foreground text-lg font-bold">{total}</text>
        <text x="60" y="72" textAnchor="middle" className="fill-muted-foreground text-[9px]">briefs</text>
      </svg>
      <ul className="min-w-0 flex-1 space-y-1.5">
        {segments.map(seg => (
          <li key={seg.label} className="flex items-center gap-2 text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: CATEGORY_COLORS[seg.label] ?? '#94a3b8' }}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-foreground">{seg.label}</span>
            <span className="shrink-0 font-medium tabular-nums text-muted-foreground">{seg.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ActivityBars({ briefs }: { briefs: Brief[] }) {
  const days = useMemo(() => {
    const counts = new Map<string, number>();
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      counts.set(d.toISOString().slice(0, 10), 0);
    }
    for (const b of briefs) {
      const key = b.publishedAt.slice(0, 10);
      if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([date, count]) => ({
      date,
      count,
      label: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    }));
  }, [briefs]);

  const max = Math.max(1, ...days.map(d => d.count));

  return (
    <div>
      <div className="flex h-28 items-end gap-1.5" role="img" aria-label="Briefs published per day, last 14 days">
        {days.map(d => (
          <div key={d.date} className="group relative flex-1">
            <div
              className={cn(
                'w-full rounded-t-sm bg-primary/70 transition-all group-hover:bg-primary',
                d.count === 0 && 'bg-muted'
              )}
              style={{ height: `${Math.max(4, (d.count / max) * 100)}%` }}
              title={`${d.label}: ${d.count} brief${d.count !== 1 ? 's' : ''}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
        <span>{days[0]?.label}</span>
        <span>{days[days.length - 1]?.label}</span>
      </div>
    </div>
  );
}

export function AnalyticsView({ briefs, stats }: AnalyticsViewProps) {
  const categorySegments = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of briefs) counts.set(b.category, (counts.get(b.category) ?? 0) + 1);
    return Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [briefs]);

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const b of briefs) for (const t of b.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }, [briefs]);

  const topTrending = useMemo(
    () => [...briefs].sort((a, b) => (b.trendingScore ?? 0) - (a.trendingScore ?? 0)).slice(0, 5),
    [briefs]
  );

  const maxTagCount = topTags[0]?.[1] ?? 1;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" aria-labelledby="analytics-heading">
      <h2 id="analytics-heading" className="mb-4 text-xl font-semibold text-foreground">Analytics</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {/* Category donut */}
        <div className="glass-panel rounded-xl border border-border p-5">
          <h3 className="mb-4 text-sm font-semibold text-foreground">By category</h3>
          <Donut segments={categorySegments} />
        </div>

        {/* Daily activity */}
        <div className="glass-panel rounded-xl border border-border p-5">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Activity — last 14 days</h3>
          <ActivityBars briefs={briefs} />
        </div>

        {/* Top tags */}
        <div className="glass-panel rounded-xl border border-border p-5">
          <h3 className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Tag className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            Top tags
          </h3>
          <ul className="space-y-2">
            {topTags.map(([tag, count]) => (
              <li key={tag} className="flex items-center gap-2 text-xs">
                <span className="w-28 shrink-0 truncate text-foreground">{tag}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary/70" style={{ width: `${(count / maxTagCount) * 100}%` }} />
                </div>
                <span className="w-6 shrink-0 text-right font-medium tabular-nums text-muted-foreground">{count}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Trending */}
        <div className="glass-panel rounded-xl border border-border p-5">
          <h3 className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <TrendingUp className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            Highest trending
          </h3>
          <ul className="space-y-2.5">
            {topTrending.map((b, i) => (
              <li key={b.id} className="flex items-center gap-2 text-xs">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">{i + 1}</span>
                <a
                  href={b.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate text-foreground hover:text-primary hover:underline"
                >
                  {b.title}
                </a>
                <span className="shrink-0 font-medium tabular-nums text-muted-foreground">{b.trendingScore ?? 0}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Stat summary */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Briefs', value: stats.totalBriefs },
          { label: 'Research Papers', value: stats.researchPapers },
          { label: 'Open-Source Releases', value: stats.openSourceReleases },
          { label: 'Actionable Tools', value: stats.actionableTools },
        ].map(s => (
          <div key={s.label} className="glass-panel rounded-xl border border-border p-4 text-center">
            <p className="text-2xl font-bold tabular-nums text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
