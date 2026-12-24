import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  // Compact date so it never wraps inside cards
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'AI & Models': 'category-ai',
    'Research Papers': 'category-research',
    'Open-Source & Dev': 'category-oss',
    'Benchmarks & Infra': 'category-benchmarks',
    'Actionable Tools': 'category-pink',
    'Security': 'category-security',
    'Tech News': 'category-tech',
    'Developer Articles': 'category-dev',
  };
  return colors[category] || 'bg-muted text-muted-foreground border-border';
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function exportToJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToCsv(briefs: Array<Record<string, unknown>>, filename: string): void {
  if (briefs.length === 0) return;
  const headers = Object.keys(briefs[0]);
  const escapeCell = (value: unknown): string => {
    const str = Array.isArray(value)
      ? value.join('; ')
      : value == null
        ? ''
        : String(value);
    // Quote when the value contains a delimiter, quote, or newline
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = briefs.map(brief =>
    headers.map(header => escapeCell(brief[header])).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}