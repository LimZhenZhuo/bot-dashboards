import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, CornerDownLeft, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Brief } from '../types';

export interface PaletteAction {
  id: string;
  label: string;
  hint?: string;
  icon: 'theme' | 'refresh' | 'export' | 'bookmarks' | 'analytics' | 'archive';
  run: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  briefs: Brief[];
  actions: PaletteAction[];
  onSelectBrief: (brief: Brief) => void;
}

const ICONS: Record<PaletteAction['icon'], string> = {
  theme: '◐',
  refresh: '↻',
  export: '↓',
  bookmarks: '★',
  analytics: '▤',
  archive: '⌛',
};

export function CommandPalette({ isOpen, onClose, briefs, actions, onSelectBrief }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      // Multiple frames: some engines restore focus to the previously
      // focused element after the previous palette instance unmounts
      requestAnimationFrame(() => inputRef.current?.focus());
      const t = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  const items = useMemo(() => {
    const q = query.toLowerCase().trim();
    const actionItems = q
      ? actions.filter(a => a.label.toLowerCase().includes(q))
      : actions;
    const briefItems = q
      ? briefs.filter(b =>
          b.title.toLowerCase().includes(q) ||
          b.tags.some(t => t.toLowerCase().includes(q)) ||
          b.category.toLowerCase().includes(q)
        )
      : briefs.slice(0, 5);
    return [
      ...actionItems.map(a => ({ type: 'action' as const, action: a })),
      ...briefItems.slice(0, 8).map(b => ({ type: 'brief' as const, brief: b })),
    ];
  }, [query, actions, briefs]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const runItem = (index: number) => {
    const item = items[index];
    if (!item) return;
    onClose();
    if (item.type === 'action') item.action.run();
    else onSelectBrief(item.brief);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, items.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runItem(activeIndex);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[15vh]" role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="fixed inset-0 z-0 bg-black/50 animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card shadow-2xl animate-slide-up"
        onKeyDown={handleKeyDown}
      >
        {/* Input */}
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search briefs or run a command..."
            className="w-full bg-transparent py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            aria-label="Command palette input"
            aria-activedescendant={items[activeIndex] ? `palette-item-${activeIndex}` : undefined}
          />
          <kbd className="shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">esc</kbd>
        </div>

        {/* Items */}
        <div ref={listRef} className="max-h-80 overflow-y-auto p-2" role="listbox">
          {items.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">No matches</p>
          )}
          {items.map((item, i) => (
            <button
              key={item.type === 'action' ? item.action.id : item.brief.id}
              id={`palette-item-${i}`}
              onClick={() => runItem(i)}
              onMouseEnter={() => setActiveIndex(i)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                i === activeIndex ? 'bg-accent text-foreground' : 'text-foreground'
              )}
              role="option"
              aria-selected={i === activeIndex}
            >
              {item.type === 'action' ? (
                <>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs text-primary" aria-hidden="true">
                    {ICONS[item.action.icon]}
                  </span>
                  <span className="flex-1 truncate">{item.action.label}</span>
                  {item.action.hint && (
                    <kbd className="shrink-0 text-[10px] text-muted-foreground">{item.action.hint}</kbd>
                  )}
                </>
              ) : (
                <>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground" aria-hidden="true">
                    ↗
                  </span>
                  <span className="flex-1 truncate">{item.brief.title}</span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{item.brief.category}</span>
                </>
              )}
            </button>
          ))}
        </div>

        {/* Footer hints */}
        <div className="flex items-center gap-4 border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3" aria-hidden="true" /><ArrowDown className="h-3 w-3" aria-hidden="true" /> navigate</span>
          <span className="flex items-center gap-1"><CornerDownLeft className="h-3 w-3" aria-hidden="true" /> select</span>
        </div>
      </div>
    </div>
  );
}
