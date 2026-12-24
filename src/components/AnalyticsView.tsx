import { useMemo, useEffect, useState } from 'react';
import { TrendingUp, Tag } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Brief, Stats } from '../types';

interface AnalyticsViewProps {
  briefs: Brief[];
  stats: Stats;
}

const CATEGORY_COLORS: Record<string, string> = {
  'AI & Models': '#ff4fd8',
  'Research Papers': '#b388ff',
  'Open-Source & Dev': '#00e5ff',
  'Benchmarks & Infra': '#ff9d2d',
  'Tech News': '#ffd166',
  'Developer Articles': '#00e5ff',
  'Security': '#ff2d55',
  'Actionable Tools': '#ff4fd8',
};

function polar(cx: number, cy: number, r: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

/** Spider/radar chart of category distribution (replaces the donut). */
function RadarChart({ segments }: { segments: Array<{ label: string; value: number }> }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const n = Math.max(3, segments.length);
  const cx = 60;
  const cy = 60;
  const maxR = 46;

  // Axis points for each category
  const axes = segments.map((seg, i) => {
    const angle = (360 / n) * i;
    const [x, y] = polar(cx, cy, maxR, angle);
    return { ...seg, angle, x, y };
  });

  // Data polygon: radius proportional to share of total
  const polyPoints = axes
    .map(a => polar(cx, cy, maxR * (a.value / total), a.angle))
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');

  // Grid rings at 25/50/75/100%
  const rings = [0.25, 0.5, 0.75, 1].map(f =>
    axes.map(a => polar(cx, cy, maxR * f, a.angle))
      .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ')
  );

  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 120 120" className="h-40 w-40 shrink-0" role="img" aria-label="Category distribution radar chart">
        {rings.map((points, i) => (
          <polygon key={i} points={points} fill="none" stroke="var(--color-border)" strokeWidth="0.6" opacity={0.5 + i * 0.1} />
        ))}
        {axes.map(a => (
          <line key={a.label} x1={cx} y1={cy} x2={a.x} y2={a.y} stroke="var(--color-border)" strokeWidth="0.6" />
        ))}
        <polygon
          className="radar-poly"
          points={polyPoints}
          fill="color-mix(in srgb, var(--color-primary) 18%, transparent)"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {axes.map(a => {
          const [px, py] = polar(cx, cy, maxR * (a.value / total), a.angle);
          return <circle key={a.label} cx={px} cy={py} r="1.8" fill="var(--color-primary)" />;
        })}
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

/** Stat number that counts up from 0 to the target value. */
function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value <= 0) return;
    const duration = 900;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const progress = Math.min(1, (t - start) / duration);
      // ease-out cubic for a satisfying deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className="tabular-nums">{display}</span>;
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
        {days.map((d, i) => (
          <div key={d.date} className="group relative flex-1">
            <div
              className={cn(
                'animate-bar-grow w-full rounded-t-sm bg-primary/70 transition-all group-hover:bg-primary',
                d.count === 0 && 'bg-muted'
              )}
              style={{ height: `${Math.max(4, (d.count / max) * 100)}%`, animationDelay: `${i * 45}ms` }}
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
      <h2 id="analytics-heading" className="font-cyber neon-glow terminal-cursor mb-4 text-xl font-bold text-foreground">Analytics</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {/* Category radar */}
        <div className="hud-panel glass-panel rounded-xl border border-border p-5">
          <h3 className="panel-title mb-4 text-xs font-semibold text-muted-foreground">[ CATEGORY_DIST ]</h3>
          <RadarChart segments={categorySegments} />
        </div>

        {/* Daily activity */}
        <div className="hud-panel glass-panel rounded-xl border border-border p-5">
          <h3 className="panel-title mb-4 text-xs font-semibold text-muted-foreground">[ ACTIVITY_14D ]</h3>
          <ActivityBars briefs={briefs} />
        </div>

        {/* Top tags */}
        <div className="hud-panel glass-panel rounded-xl border border-border p-5">
          <h3 className="panel-title mb-4 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Tag className="h-4 w-4" aria-hidden="true" />
            [ TOP_TAGS ]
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
        <div className="hud-panel glass-panel rounded-xl border border-border p-5">
          <h3 className="panel-title mb-4 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            [ TOP_TRENDING ]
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
          <div key={s.label} className="hud-corners glass-panel rounded-xl border border-border p-4 text-center">
            <p className="font-cyber text-2xl font-bold text-foreground"><CountUp value={s.value} /></p>
            <p className="panel-title mt-1 text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
