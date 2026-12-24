import { useEffect } from 'react';

/**
 * The dashboard is dark-only (synthwave cyberpunk theme). This hook exists so
 * legacy callers keep working: it guarantees the `.dark` class is always on
 * <html> — every cyberpunk effect in index.css is scoped to `.dark`.
 */
export function useTheme() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light');
    root.classList.add('dark');
    // Old builds persisted a theme preference — clear it so nothing fights us
    try {
      localStorage.removeItem('theme');
    } catch {
      // Ignore storage errors
    }
  }, []);

  return { theme: 'dark' as const };
}