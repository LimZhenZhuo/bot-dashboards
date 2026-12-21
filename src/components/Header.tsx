import { useState } from 'react';
import { Bot, RefreshCw, GitBranch, ExternalLink, Download, Sun, Moon, Bookmark } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { cn } from '../lib/utils';
import type { Meta } from '../types';

interface HeaderProps {
  meta: Meta;
  onRefresh: () => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onSchemaView: () => void;
  onSyncJson: () => void;
  onToggleBookmarks: () => void;
  showBookmarks: boolean;
}

export function Header({ meta, onRefresh, onExportJson, onExportCsv, onSchemaView, onSyncJson, onToggleBookmarks, showBookmarks }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 glass-panel">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="gradient-ring flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary shadow-sm transition-transform hover:scale-105">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gradient">Live Dashboards</h1>
              <p className="text-xs text-muted-foreground">Curated Tech / Research Digest</p>
            </div>
          </div>

          {/* Status Badge & Last Updated */}
          <div className="hidden md:flex items-center gap-4">
            <div className="gradient-ring flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse absolute inset-0 h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative h-full w-full rounded-full bg-primary" />
              </span>
              Auto-Updated by Bot
            </div>
            <time className="text-sm text-muted-foreground" dateTime={meta.lastUpdated}>
              Last updated: {new Date(meta.lastUpdated).toLocaleString()}
            </time>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onSyncJson}
              className="hidden sm:flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
              title="Sync JSON (Ctrl+S)"
            >
              <GitBranch className="h-4 w-4" />
              Sync JSON
            </button>
            <button
              onClick={onSchemaView}
              className="hidden sm:flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
              title="View Bot Schema"
            >
              <ExternalLink className="h-4 w-4" />
              Bot Schema
            </button>
            <div className="relative" role="menu">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
                aria-expanded={showMenu}
                aria-haspopup="menu"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 z-50 mt-2 w-48 origin-top-right rounded-md bg-popover p-1 shadow-lg ring-1 ring-border animate-fade-in">
                    <button
                      onClick={() => { onExportJson(); setShowMenu(false); }}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-popover-foreground hover:bg-accent"
                      role="menuitem"
                    >
                      <Download className="h-4 w-4" />
                      Export JSON
                      <kbd className="ml-auto text-xs text-muted-foreground">Ctrl+E</kbd>
                    </button>
                    <button
                      onClick={() => { onExportCsv(); setShowMenu(false); }}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-popover-foreground hover:bg-accent"
                      role="menuitem"
                    >
                      <Download className="h-4 w-4" />
                      Export CSV
                      <kbd className="ml-auto text-xs text-muted-foreground">Ctrl+Shift+E</kbd>
                    </button>
                  </div>
                </>
              )}
            </div>
            <button
              onClick={onToggleBookmarks}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors',
                showBookmarks && 'bg-primary/10 text-primary'
              )}
              aria-label={showBookmarks ? 'Hide bookmarks' : 'Show bookmarks'}
              title="Bookmarks (B)"
            >
              <Bookmark className={cn('h-5 w-5', showBookmarks && 'fill-current')} />
            </button>
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Toggle theme (Ctrl+T)`}
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            <button
              onClick={onRefresh}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors"
              aria-label="Refresh data"
              title="Refresh (Ctrl+R)"
            >
              <RefreshCw className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}