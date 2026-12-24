import { useEffect, useRef, useState } from 'react';
import {
  Newspaper, Bookmark, BarChart3, History, Wrench, Compass, Code2, X, UserRound,
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { MainView } from '../types';

export interface SidebarItem {
  id: MainView;
  label: string;
  icon: typeof Newspaper;
  description: string;
}

export const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: 'personal', label: 'My Dashboard', icon: UserRound, description: 'Your personal home' },
  { id: 'digest', label: 'Digest', icon: Newspaper, description: 'Latest briefs & featured' },
  { id: 'top-tools', label: 'Top Skills & MCP', icon: Wrench, description: 'Most-starred GitHub tools' },
  { id: 'skill-finder', label: 'Skill Finder', icon: Compass, description: 'Find skills/MCP for a tech' },
  { id: 'vibe-guide', label: 'How to VibeCoding', icon: Code2, description: 'Guide to building with AI' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Charts & trends' },
  { id: 'archive', label: 'Archive', icon: History, description: 'Historical snapshots' },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, description: 'Your saved briefs' },
];

interface SidebarProps {
  activeView: MainView;
  onNavigate: (view: MainView) => void;
  /** Mobile drawer open state */
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface SidebarNavProps {
  activeView: MainView;
  onNavigate: (view: MainView) => void;
  onAfterNavigate?: () => void;
  /** When true, show only icons (desktop collapsed rail) */
  compact?: boolean;
}

function SidebarNav({ activeView, onNavigate, onAfterNavigate, compact }: SidebarNavProps) {
  return (
    <nav aria-label="Main navigation">
      {!compact && (
        <p className="panel-title mb-2 px-3 text-[10px] text-muted-foreground">[ NAVIGATION ]</p>
      )}
      <ul className="space-y-1">
        {SIDEBAR_ITEMS.map((item, i) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <li key={item.id}>
              <button
                onClick={() => {
                  onNavigate(item.id);
                  onAfterNavigate?.();
                }}
                className={cn(
                  'btn-neon group relative flex w-full items-start rounded-lg border border-transparent py-2.5 text-left transition-all duration-200',
                  compact ? 'justify-center px-0' : 'gap-3 px-3',
                  active
                    ? 'active-scan icon-glow-pulse border-primary/40 bg-primary/10 text-primary neon-glow'
                    : 'text-foreground hover:bg-accent hover:border-primary/20'
                )}
                aria-current={active ? 'page' : undefined}
                aria-label={compact ? item.label : undefined}
                title={compact ? `${item.label} — ${item.description}` : undefined}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    compact && 'h-5 w-5',
                    active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                  )}
                  aria-hidden="true"
                />
                {!compact && (
                  <span className="min-w-0 flex-1">
                    <span className={cn('flex items-center gap-2 text-sm font-medium', active && 'text-primary')}>
                      <span className="font-terminal text-[9px] text-muted-foreground/70">{String(i + 1).padStart(2, '0')}</span>
                      {item.label}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Sidebar({ activeView, onNavigate, mobileOpen, onMobileClose }: SidebarProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  // Desktop rail: collapsed (icons only) until hovered, collapses again when
  // the pointer leaves the sidebar.
  const [expanded, setExpanded] = useState(false);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onMobileClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [mobileOpen, onMobileClose]);

  return (
    <>
      {/* Desktop sidebar: fixed 72px icon rail. On hover the nav expands into
          an overlay panel that floats above main content — the page layout
          never shifts. The panel is a child of the aside, so while the pointer
          is anywhere over it the aside never fires mouseleave. */}
      <aside
        className="sticky top-16 z-30 hidden h-[calc(100vh-4rem)] w-[4.5rem] shrink-0 border-r border-border/50 bg-background/60 backdrop-blur-sm lg:block"
        aria-label="Sidebar"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
      >
        <div className="data-stream" aria-hidden="true" />
        {/* Collapsed rail — icon-only, always mounted. Hidden from AT and
            interaction while the expanded panel covers it, so the nav is
            never exposed twice. */}
        <div className="h-full p-3" aria-hidden={expanded} inert={expanded}>
          <SidebarNav activeView={activeView} onNavigate={onNavigate} compact />
        </div>
        {/* Expanded panel — always mounted so it can transition both ways:
            slides in from the left edge and fades, like the mobile drawer.
            Collapses after a nav item is clicked so it stops covering the
            main content. */}
        <div
          className={cn(
            'absolute left-0 top-0 h-full w-64 overflow-y-auto border-r border-border/50 bg-background/95 shadow-xl backdrop-blur-sm transition-all duration-200 ease-out',
            expanded ? 'translate-x-0 opacity-100' : 'invisible -translate-x-full opacity-0 pointer-events-none'
          )}
          aria-hidden={!expanded}
          inert={!expanded}
        >
          <SidebarNav activeView={activeView} onNavigate={onNavigate} onAfterNavigate={() => setExpanded(false)} />
        </div>
      </aside>

      {/* Mobile drawer */}
      <div
        className={cn('fixed inset-0 z-50 lg:hidden', mobileOpen ? 'pointer-events-auto' : 'pointer-events-none')}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop */}
        <div
          className={cn(
            'absolute inset-0 bg-black/50 transition-opacity duration-200',
            mobileOpen ? 'opacity-100' : 'opacity-0'
          )}
          onClick={onMobileClose}
        />
        {/* Drawer panel */}
        <div
          ref={drawerRef}
          className={cn(
            'absolute left-0 top-0 h-full w-72 max-w-[85vw] border-r border-border bg-background shadow-xl transition-transform duration-200 ease-out',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="flex items-center justify-between border-b border-border/50 p-4">
            <h2 className="text-sm font-semibold text-foreground">Navigation</h2>
            <button
              onClick={onMobileClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="p-3">
            <SidebarNav activeView={activeView} onNavigate={onNavigate} onAfterNavigate={onMobileClose} />
          </div>
        </div>
      </div>
    </>
  );
}
