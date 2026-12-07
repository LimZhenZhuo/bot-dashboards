import { useEffect, useCallback } from 'react';

interface ShortcutHandlers {
  onSearchFocus?: () => void;
  onNextItem?: () => void;
  onPrevItem?: () => void;
  onOpenSelected?: () => void;
  onToggleTheme?: () => void;
  onExportJson?: () => void;
  onExportCsv?: () => void;
  onRefresh?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Ignore if typing in input/textarea
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      // Allow Escape to blur
      if (event.key === 'Escape') {
        target.blur();
      }
      return;
    }

    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const modifier = isMac ? event.metaKey : event.ctrlKey;

    switch (event.key) {
      case '/':
        if (!modifier) {
          event.preventDefault();
          handlers.onSearchFocus?.();
        }
        break;
      case 'j':
      case 'ArrowDown':
        if (!modifier) {
          event.preventDefault();
          handlers.onNextItem?.();
        }
        break;
      case 'k':
      case 'ArrowUp':
        if (!modifier) {
          event.preventDefault();
          handlers.onPrevItem?.();
        }
        break;
      case 'Enter':
        if (!modifier) {
          event.preventDefault();
          handlers.onOpenSelected?.();
        }
        break;
      case 't':
        if (modifier) {
          event.preventDefault();
          handlers.onToggleTheme?.();
        }
        break;
      case 'e':
        if (modifier && event.shiftKey) {
          event.preventDefault();
          handlers.onExportJson?.();
        } else if (modifier) {
          event.preventDefault();
          handlers.onExportCsv?.();
        }
        break;
      case 'r':
        if (modifier) {
          event.preventDefault();
          handlers.onRefresh?.();
        }
        break;
      case '?':
        if (event.shiftKey) {
          event.preventDefault();
          // Could show help modal
          console.log('Show keyboard shortcuts help');
        }
        break;
    }
  }, [handlers]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}