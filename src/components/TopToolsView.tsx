import { useState, useMemo, useRef, useEffect } from 'react';
import { Star, GitFork, Search, X, Trophy, ExternalLink, Clock, ArrowUpDown, ChevronDown } from 'lucide-react';
import { cn, formatRelativeTime } from '../lib/utils';
import { HighlightText } from './HighlightText';
import type { TopTool } from '../types';

interface TopToolsViewProps {
  tools: TopTool[];
}

type SortKey = 'stars' | 'forks' | 'recent';

const SORT_LABELS: Record<SortKey, string> = {
  stars: 'Most stars',
  forks: 'Most forks',
  recent: 'Recently updated',
};

function formatStars(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return String(count);
}

const KIND_STYLES: Record<string, string> = {
  'MCP Server': 'bg-sky-500/15 text-sky-500 border-sky-500/30',
  'Agent Skill': 'bg-purple-500/15 text-purple-500 border-purple-500/30',
  'Agent Tooling': 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
};

export function TopToolsView({ tools }: TopToolsViewProps) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('stars');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  // Close sort dropdown on outside click
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tools) counts.set(t.category, (counts.get(t.category) ?? 0) + 1);
    return [
      { id: 'all', label: 'All', count: tools.length },
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([id, count]) => ({ id, label: id, count })),
    ];
  }, [tools]);

  const filtered = useMemo(() => {
    let result = tools;
    if (activeCategory !== 'all') {
      result = result.filter(t => t.category === activeCategory);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.topics.some(topic => topic.toLowerCase().includes(q)) ||
        t.language.toLowerCase().includes(q)
      );
    }
    const sorted = [...result];
    switch (sort) {
      case 'stars':
        sorted.sort((a, b) => b.stars - a.stars);
        break;
      case 'forks':
        sorted.sort((a, b) => b.forks - a.forks);
        break;
      case 'recent':
        sorted.sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime());
        break;
    }
    return sorted;
  }, [tools, activeCategory, searchQuery, sort]);

  if (tools.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8" aria-labelledby="top-tools-heading">
        <h2 id="top-tools-heading" className="text-xl font-semibold text-foreground">Top Skills & MCP</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          No tool data yet — the bot will populate this on the next update cycle.
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" aria-labelledby="top-tools-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="top-tools-heading" className="flex items-center gap-2 text-xl font-semibold text-foreground">
          <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
          Top Skills & MCP
        </h2>
        <p className="text-xs text-muted-foreground">
          Most-starred MCP servers, agent skills & tooling on GitHub
        </p>
      </div>

      {/* Search & Sort */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative max-w-md flex-1">
          <label htmlFor="tools-search" className="sr-only">Search tools</label>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="tools-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tools, topics, languages..."
            className="w-full rounded-lg border border-border bg-background/70 py-2 pl-9 pr-8 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            autoComplete="off"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <div className="relative" ref={sortDropdownRef}>
          <button
            onClick={() => setShowSortDropdown(!showSortDropdown)}
            className={cn(
              'flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent',
              showSortDropdown && 'border-primary/50'
            )}
            aria-label="Sort tools"
            aria-haspopup="listbox"
            aria-expanded={showSortDropdown}
          >
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            {SORT_LABELS[sort]}
            <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', showSortDropdown && 'rotate-180')} aria-hidden="true" />
          </button>
          {showSortDropdown && (
            <div
              className="absolute right-0 z-50 mt-2 w-44 rounded-md border border-border bg-popover p-1 shadow-lg ring-1 ring-border animate-fade-in"
              role="listbox"
              aria-label="Sort options"
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map(option => (
                <button
                  key={option}
                  onClick={() => {
                    setSort(option);
                    setShowSortDropdown(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded px-3 py-1.5 text-sm text-popover-foreground transition-colors hover:bg-accent',
                    sort === option && 'font-medium text-primary'
                  )}
                  role="option"
                  aria-selected={sort === option}
                >
                  {SORT_LABELS[option]}
                  {sort === option && <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category pills */}
      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter tools by category">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200',
              activeCategory === cat.id
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                : 'border border-border bg-background/70 text-foreground hover:bg-accent'
            )}
            aria-pressed={activeCategory === cat.id}
          >
            {cat.label}
            <span className={cn(
              'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-medium',
              activeCategory === cat.id ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
            )}>
              {cat.count}
            </span>
          </button>
        ))}
      </div>

      {/* Ranked list */}
      <ol className="space-y-2.5">
        {filtered.map((tool, index) => (
          <li key={tool.id}>
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-corners glitch-hover glass-panel spotlight-card group flex items-start gap-4 rounded-xl border border-border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
            >
              {/* Rank */}
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold tabular-nums',
                  index === 0 && 'bg-amber-400/20 text-amber-500',
                  index === 1 && 'bg-slate-400/20 text-slate-400',
                  index === 2 && 'bg-orange-400/20 text-orange-500',
                  index > 2 && 'bg-muted text-muted-foreground'
                )}
                aria-label={`Rank ${index + 1}`}
              >
                {index + 1}
              </span>

              {/* Body */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                    <HighlightText text={tool.name} query={searchQuery} />
                  </h3>
                  <span className={cn('inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium', KIND_STYLES[tool.category] ?? 'bg-muted text-muted-foreground border-border')}>
                    {tool.category}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[13px] text-muted-foreground">
                  <HighlightText text={tool.description} query={searchQuery} />
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    {formatStars(tool.stars)}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatStars(tool.forks)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Updated {formatRelativeTime(tool.pushedAt)}
                  </span>
                  {tool.language !== 'Unknown' && (
                    <span className="rounded bg-muted px-1.5 py-0.5 font-medium">{tool.language}</span>
                  )}
                  {tool.topics.slice(0, 3).map(topic => (
                    <span key={topic} className="rounded-full border border-border px-1.5 py-0.5">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>

      {filtered.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No tools match your filters
        </p>
      )}
    </section>
  );
}
