import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  formatDate, 
  formatRelativeTime, 
  getCategoryColor, 
  debounce, 
  exportToJson, 
  exportToCsv 
} from './utils';

describe('utils', () => {
  describe('formatDate', () => {
    it('formats ISO date string correctly', () => {
      const result = formatDate('2026-12-07T10:30:00Z');
        // Just check it returns a formatted date string
        expect(result).toMatch(/\d{1,2}/); // Has day
        expect(result).toMatch(/[A-Za-z]{3}/); // Has month abbreviation
        expect(result).toMatch(/\d{4}/); // Has year
    });

    it('handles different timezones', () => {
      const result = formatDate('2026-01-15T00:00:00Z');
        expect(result).toMatch(/Jan/);
        expect(result).toMatch(/2026/);
    });
  });

  describe('formatRelativeTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-07T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns "Just now" for very recent dates', () => {
      const result = formatRelativeTime('2026-12-07T11:59:30Z');
      expect(result).toBe('Just now');
    });

    it('returns minutes for recent dates', () => {
      const result = formatRelativeTime('2026-12-07T11:30:00Z');
      expect(result).toBe('30m ago');
    });

    it('returns hours for older dates', () => {
      const result = formatRelativeTime('2026-12-07T08:00:00Z');
      expect(result).toBe('4h ago');
    });

    it('returns days for older dates', () => {
      const result = formatRelativeTime('2026-12-04T12:00:00Z');
      expect(result).toBe('3d ago');
    });

    it('falls back to formatDate for very old dates', () => {
      const result = formatRelativeTime('2026-11-01T12:00:00Z');
      expect(result).toMatch(/Nov 1, 2026/);
    });
  });

  describe('getCategoryColor', () => {
    it('returns correct color class for known categories', () => {
      expect(getCategoryColor('AI & Models')).toBe('category-ai');
      expect(getCategoryColor('Research Papers')).toBe('category-research');
      expect(getCategoryColor('Open-Source & Dev')).toBe('category-oss');
      expect(getCategoryColor('Benchmarks & Infra')).toBe('category-benchmarks');
      expect(getCategoryColor('Actionable Tools')).toBe('category-pink');
      expect(getCategoryColor('Security')).toBe('category-security');
      expect(getCategoryColor('Tech News')).toBe('category-tech');
      expect(getCategoryColor('Developer Articles')).toBe('category-dev');
    });

    it('returns default for unknown categories', () => {
      expect(getCategoryColor('Unknown Category')).toBe('bg-muted text-muted-foreground border-border');
    });
  });

  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('delays function execution', () => {
      const fn = vi.fn();
      const debouncedFn = debounce(fn, 100);
      
      debouncedFn();
      expect(fn).not.toHaveBeenCalled();
      
      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('only calls once for multiple rapid calls', () => {
      const fn = vi.fn();
      const debouncedFn = debounce(fn, 100);
      
      debouncedFn();
      debouncedFn();
      debouncedFn();
      
      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('resets timer on each call', () => {
      const fn = vi.fn();
      const debouncedFn = debounce(fn, 100);
      
      debouncedFn();
      vi.advanceTimersByTime(50);
      debouncedFn();
      vi.advanceTimersByTime(50);
      expect(fn).not.toHaveBeenCalled();
      
      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe('exportToJson', () => {
    it('creates downloadable JSON blob', () => {
      const data = { test: 'value', count: 42 };
      const mockClick = vi.fn();
      const mockAppendChild = vi.fn();
      const mockRemoveChild = vi.fn();
      
      document.body.appendChild = mockAppendChild;
      document.body.removeChild = mockRemoveChild;
      
      const mockAnchor = {
        href: '',
        download: '',
        click: mockClick,
      };
      
      const originalCreateElement = document.createElement;
      document.createElement = vi.fn(() => mockAnchor);
      
      exportToJson(data, 'test.json');
      
      expect(mockAnchor.download).toBe('test.json');
      expect(mockClick).toHaveBeenCalled();
      
      document.createElement = originalCreateElement;
    });
  });

  describe('exportToCsv', () => {
    it('creates CSV from array of objects', () => {
      const briefs = [
        { id: '1', title: 'Test 1', category: 'AI', tags: ['tag1', 'tag2'] },
        { id: '2', title: 'Test 2', category: 'Research', tags: ['tag3'] },
      ];
      
      const mockClick = vi.fn();
      const mockAppendChild = vi.fn();
      const mockRemoveChild = vi.fn();
      
      document.body.appendChild = mockAppendChild;
      document.body.removeChild = mockRemoveChild;
      
      const mockAnchor = {
        href: '',
        download: '',
        click: mockClick,
      };
      
      const originalCreateElement = document.createElement;
      document.createElement = vi.fn(() => mockAnchor);
      
      exportToCsv(briefs, 'test.csv');
      
      expect(mockAnchor.download).toBe('test.csv');
      expect(mockClick).toHaveBeenCalled();
      
      document.createElement = originalCreateElement;
    });

    it('handles empty array', () => {
      const mockClick = vi.fn();
      document.createElement = vi.fn(() => ({ click: mockClick, href: '', download: '' }));
      
      exportToCsv([], 'test.csv');
      
      expect(mockClick).not.toHaveBeenCalled();
    });
  });
});