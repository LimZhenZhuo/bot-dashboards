import { useState, useRef, useEffect } from 'react';
import { Search, X, Filter, Tag, ChevronDown, ArrowUpDown, Clock3, LayoutGrid, List, Inbox, CheckCheck } from 'lucide-react';
import { cn } from '../lib/utils';
import { FilterPresets } from './FilterPresets';
import type { CategoryId, Category } from '../types';
import type { SortOption, TimeRange } from '../hooks/useBriefFilters';

interface SearchFilterProps {
  categories: Category[];
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  allTags: string[];
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  onClearTags: () => void;
  resultsCount: number;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
  view: 'grid' | 'list';
  onViewChange: (view: 'grid' | 'list') => void;
  onApplyPreset: (preset: { category: string; searchQuery: string; selectedTags: string[] }) => void;
  /** When true, only briefs the user hasn't opened yet are shown */
  unreadOnly?: boolean;
  onUnreadOnlyChange?: (value: boolean) => void;
  /** How many briefs are currently unread */
  unreadCount?: number;
  /** Mark every brief in the current filtered view as read */
  onMarkAllRead?: () => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  trending: 'Trending',
  category: 'By category',
};

const TIME_RANGES: Array<{ id: TimeRange; label: string }> = [
  { id: 'all', label: 'All time' },
  { id: '24h', label: '24h' },
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
];

export function SearchFilter({
  categories,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  allTags,
  selectedTags,
  onTagToggle,
  onClearTags,
  resultsCount,
  sort,
  onSortChange,
  timeRange,
  onTimeRangeChange,
  view,
  onViewChange,
  onApplyPreset,
  unreadOnly = false,
  onUnreadOnlyChange,
  unreadCount = 0,
  onMarkAllRead,
}: SearchFilterProps) {
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const tagDropdownRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tagDropdownRef.current && !tagDropdownRef.current.contains(event.target as Node)) {
        setShowTagDropdown(false);
      }
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setShowTagDropdown(false);
      setShowSortDropdown(false);
      searchInputRef.current?.blur();
    }
  };

  return (
    <section className="relative z-30 border-b border-border/50 glass-panel" aria-labelledby="filter-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <div className="space-y-4">
          {/* Filter Presets */}
          <FilterPresets
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            selectedTags={selectedTags}
            onApplyPreset={onApplyPreset}
          />

          {/* Search & Category Pills */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <label htmlFor="search" className="sr-only">Search briefs</label>
              <div className="relative group/search">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/search:text-primary" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id="search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search briefs... (press / to focus)"
                  className="w-full rounded-lg border border-border bg-background/70 pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:shadow-md focus:shadow-primary/5"
                  autoComplete="off"
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {resultsCount} brief{resultsCount !== 1 ? 's' : ''} found
              </p>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => onCategoryChange(cat.id as CategoryId)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200',
                    activeCategory === cat.id
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 scale-105'
                      : 'bg-background/70 text-foreground hover:bg-accent hover:scale-105 border border-border'
                  )}
                  aria-pressed={activeCategory === cat.id}
                >
                  {cat.label}
                  <span className={cn(
                    'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-medium transition-colors',
                    activeCategory === cat.id
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Sort, Time Range & View Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Sort Dropdown */}
            <div className="relative" ref={sortDropdownRef}>
              <button
                onClick={() => setShowSortDropdown(!showSortDropdown)}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent',
                  showSortDropdown && 'border-primary'
                )}
                aria-expanded={showSortDropdown}
                aria-haspopup="listbox"
                aria-label="Sort briefs"
              >
                <ArrowUpDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                {SORT_LABELS[sort]}
                <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', showSortDropdown && 'rotate-180')} aria-hidden="true" />
              </button>
              {showSortDropdown && (
                <div
                  className="absolute z-50 mt-2 w-44 rounded-md border border-border bg-popover p-1 shadow-lg ring-1 ring-border animate-fade-in"
                  role="listbox"
                  aria-label="Sort options"
                >
                  {(Object.keys(SORT_LABELS) as SortOption[]).map(option => (
                    <button
                      key={option}
                      onClick={() => {
                        onSortChange(option);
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

            {/* Time Range Chips */}
            <div className="flex items-center gap-1 rounded-lg border border-border bg-background/70 p-0.5" role="group" aria-label="Filter by time range">
              <Clock3 className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              {TIME_RANGES.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => onTimeRangeChange(id)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                    timeRange === id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                  aria-pressed={timeRange === id}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Unread only toggle */}
            {onUnreadOnlyChange && (
              <button
                onClick={() => onUnreadOnlyChange(!unreadOnly)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
                  unreadOnly
                    ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                    : 'border-border bg-background/70 text-foreground hover:bg-accent'
                )}
                aria-pressed={unreadOnly}
                aria-label={`Show unread only (${unreadCount} unread)`}
                title="Show only briefs you haven't opened yet"
              >
                <Inbox className="h-4 w-4" aria-hidden="true" />
                Unread
                <span className={cn(
                  'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-medium',
                  unreadOnly ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}>
                  {unreadCount}
                </span>
              </button>
            )}

            {/* Mark all read */}
            {onMarkAllRead && unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                aria-label="Mark all visible briefs as read"
                title="Mark every brief in the current view as read"
              >
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                Mark all read
              </button>
            )}

            {/* View Toggle */}
            <div className="flex items-center gap-0.5 rounded-lg border border-border bg-background/70 p-0.5" role="group" aria-label="Change view">
              <button
                onClick={() => onViewChange('grid')}
                className={cn(
                  'rounded-md p-1.5 transition-colors',
                  view === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
                aria-pressed={view === 'grid'}
                aria-label="Grid view"
                title="Grid view"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                onClick={() => onViewChange('list')}
                className={cn(
                  'rounded-md p-1.5 transition-colors',
                  view === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
                aria-pressed={view === 'list'}
                aria-label="List view"
                title="List view"
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Tag Filter */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground">Filter by tags</span>
                {selectedTags.length > 0 && (
                  <button
                    onClick={onClearTags}
                    className="text-xs text-primary hover:underline"
                    aria-label="Clear all tag filters"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="relative">
                <button
                  onClick={() => setShowTagDropdown(!showTagDropdown)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground',
                    showTagDropdown && 'border-primary'
                  )}
                  aria-expanded={showTagDropdown}
                  aria-haspopup="listbox"
                  aria-label="Select tags to filter"
                >
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedTags.length > 0 ? `${selectedTags.length} selected` : 'All tags'}</span>
                  <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', showTagDropdown && 'rotate-180')} />
                </button>
                {showTagDropdown && (
                  <div
                    ref={tagDropdownRef}
                    className="absolute z-50 mt-2 w-72 max-h-60 overflow-auto rounded-md border border-border bg-popover p-2 shadow-lg ring-1 ring-border animate-fade-in"
                    role="listbox"
                  >
                    {allTags.length === 0 ? (
                      <p className="px-2 py-3 text-sm text-muted-foreground">No tags available</p>
                    ) : (
                      allTags.map((tag) => (
                        <label
                          key={tag}
                          className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm text-popover-foreground hover:bg-accent"
                          role="option"
                          aria-selected={selectedTags.includes(tag)}
                        >
                          <input
                            type="checkbox"
                            checked={selectedTags.includes(tag)}
                            onChange={() => onTagToggle(tag)}
                            className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                          />
                          <span>#{tag}</span>
                        </label>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Selected Tags Display */}
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Active tag filters">
                {selectedTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    #{tag}
                    <button
                      onClick={() => onTagToggle(tag)}
                      className="ml-1 rounded-full p-0.5 text-primary/70 hover:bg-primary/20"
                      aria-label={`Remove tag filter: ${tag}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}