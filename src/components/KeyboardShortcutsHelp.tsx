import { useEffect } from 'react';
import { X, Keyboard, Command, Key } from 'lucide-react';
import { cn } from '../lib/utils';

interface KeyboardShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

const shortcuts = [
  { keys: ['/'], description: 'Focus search' },
  { keys: ['j', 'ArrowDown'], description: 'Next item' },
  { keys: ['k', 'ArrowUp'], description: 'Previous item' },
  { keys: ['Enter'], description: 'Open selected article' },
  { keys: ['Escape'], description: 'Close modal / blur search' },
  { keys: ['Ctrl', 'T'], description: 'Toggle theme (dark/light)' },
  { keys: ['Ctrl', 'E'], description: 'Export JSON' },
  { keys: ['Ctrl', 'Shift', 'E'], description: 'Export CSV' },
  { keys: ['Ctrl', 'R'], description: 'Refresh data' },
  { keys: ['?'], description: 'Show this help' },
];

export function KeyboardShortcutsHelp({ isOpen, onClose }: KeyboardShortcutsHelpProps) {
  useEffect(() => {
    if (isOpen) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title">
      <div className="fixed inset-0 bg-black/50 animate-fade-in" onClick={onClose} aria-hidden="true" />
      
      <div className="relative w-full max-w-md bg-card rounded-xl border border-border shadow-xl animate-slide-up p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 id="shortcuts-title" className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-primary" />
            Keyboard Shortcuts
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            aria-label="Close help"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 max-h-[60vh] overflow-y-auto">
          {shortcuts.map((shortcut, index) => (
            <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {shortcut.keys.map((key, i) => (
                  <span key={i} className={cn(
                    'inline-flex items-center justify-center px-2.5 py-1 rounded text-xs font-mono font-medium bg-muted border border-border',
                    shortcut.keys.length > 1 && i < shortcut.keys.length - 1 && 'text-muted-foreground'
                  )}>
                    {key === 'Ctrl' ? <Command className="h-3.5 w-3.5" /> : key === 'ArrowUp' ? <Key className="h-3.5 w-3.5 rotate-180" /> : key === 'ArrowDown' ? <Key className="h-3.5 w-3.5" /> : key === 'Shift' ? '⇧' : key}
                  </span>
                ))}
              </div>
              <span className="text-sm text-foreground">{shortcut.description}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-border text-xs text-muted-foreground text-center">
          Press <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono">?</kbd> to close
        </div>
      </div>
    </div>
  );
}