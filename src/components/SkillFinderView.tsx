import { useState, useMemo } from 'react';
import { Search, X, Compass, ExternalLink, Terminal, Package, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { SKILL_CATALOG, searchCatalog, type CatalogEntry, type CatalogTool } from '../data/skillCatalog';

const KIND_STYLES: Record<string, string> = {
  'MCP Server': 'bg-sky-500/15 text-sky-500 border-sky-500/30',
  'Agent Skill': 'bg-purple-500/15 text-purple-500 border-purple-500/30',
};

function ToolRow({ tool }: { tool: CatalogTool }) {
  return (
    <a
      href={tool.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3 rounded-lg border border-border/60 bg-background/50 p-3 transition-all duration-200 hover:border-primary/30 hover:bg-accent/40"
    >
      <Package className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">
            {tool.name}
          </span>
          <span className={cn('inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium', KIND_STYLES[tool.kind])}>
            {tool.kind}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{tool.description}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono">{tool.repo}</code>
          {tool.install && (
            <span className="flex items-center gap-1">
              <Terminal className="h-3 w-3" aria-hidden="true" />
              <code className="font-mono">{tool.install}</code>
            </span>
          )}
        </div>
      </div>
      <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
    </a>
  );
}

function CatalogCard({ entry }: { entry: CatalogEntry }) {
  return (
    <article className="glass-panel rounded-xl border border-border p-5">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">{entry.tech}</h3>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          {entry.tools.length} {entry.tools.length === 1 ? 'tool' : 'tools'}
        </span>
      </header>
      <p className="mb-4 text-sm text-muted-foreground">{entry.summary}</p>

      {entry.prerequisites && entry.prerequisites.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-500">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Install these first
          </h4>
          <ul className="space-y-2">
            {entry.prerequisites.map(tool => (
              <li key={tool.repo}>
                <ToolRow tool={tool} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className="space-y-2.5">
        {entry.tools.map(tool => (
          <li key={tool.repo}>
            <ToolRow tool={tool} />
          </li>
        ))}
      </ul>
    </article>
  );
}

export function SkillFinderView() {
  const [query, setQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  const results = useMemo(() => searchCatalog(query), [query]);

  const visible = useMemo(() => {
    if (selectedTech) {
      const found = SKILL_CATALOG.find(e => e.tech === selectedTech);
      return found ? [found] : [];
    }
    return query.trim() ? results : SKILL_CATALOG;
  }, [selectedTech, query, results]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8" aria-labelledby="skill-finder-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="skill-finder-heading" className="flex items-center gap-2 text-xl font-semibold text-foreground">
          <Compass className="h-5 w-5 text-primary" aria-hidden="true" />
          Skill Finder
        </h2>
        <p className="text-xs text-muted-foreground">
          Find the right agent skill or MCP server for any technology
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-5 max-w-xl">
        <label htmlFor="skill-finder-search" className="sr-only">Search a technology</label>
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          id="skill-finder-search"
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedTech(null);
          }}
          placeholder='Try "godot", "postgres", "figma"...'
          className="w-full rounded-lg border border-border bg-background/70 py-2.5 pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          autoComplete="off"
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setSelectedTech(null); }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Quick chips for popular techs */}
      <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Popular technologies">
        {SKILL_CATALOG.slice(0, 6).map(entry => (
          <button
            key={entry.tech}
            onClick={() => { setSelectedTech(entry.tech); setQuery(''); }}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200',
              selectedTech === entry.tech
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                : 'border border-border bg-background/70 text-foreground hover:bg-accent'
            )}
            aria-pressed={selectedTech === entry.tech}
          >
            {entry.tech}
          </button>
        ))}
      </div>

      {/* Results */}
      {visible.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map(entry => (
            <CatalogCard key={entry.tech} entry={entry} />
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No results for "{query}" — try one of the popular technologies above.
          </p>
        </div>
      )}
    </section>
  );
}
