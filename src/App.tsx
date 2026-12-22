import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FeaturedCard } from './components/FeaturedCard';
import { SearchFilter } from './components/SearchFilter';
import { BriefsGrid } from './components/BriefsGrid';
import { Footer } from './components/Footer';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { KeyboardShortcutsHelp } from './components/KeyboardShortcutsHelp';
import { BookmarksView } from './components/BookmarksView';
import { SEO } from './components/SEO';
import { ReadingProgress } from './components/ReadingProgress';
import { CommandPalette } from './components/CommandPalette';
import { AnalyticsView } from './components/AnalyticsView';
import { ArchiveView } from './components/ArchiveView';
import { RelatedBriefsModal } from './components/RelatedBriefsModal';
import { useDashboardData } from './hooks/useDashboardData';
import { useTheme } from './hooks/useTheme';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useUserPreferences } from './hooks/useUserPreferences';
import { useBriefFilters } from './hooks/useBriefFilters';
import { useNotifications } from './hooks/useNotifications';
import { exportToJson, exportToCsv } from './lib/utils';
import type { CategoryId, Brief } from './types';
import type { SortOption, TimeRange } from './hooks/useBriefFilters';

type MainView = 'digest' | 'bookmarks' | 'analytics' | 'archive';

function App() {
  const { theme: _theme, toggleTheme } = useTheme();
  const { preferences, updatePreferences } = useUserPreferences();
  const {
    data,
    loading,
    refresh,
    allTags,
    isUsingFallback,
  } = useDashboardData();

  const [activeCategory, setActiveCategory] = useState<CategoryId>((preferences.lastCategory as CategoryId) || 'all');
  const [searchQuery, setSearchQuery] = useState(preferences.lastSearchQuery || '');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>('newest');
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [mainView, setMainView] = useState<MainView>('digest');
  const [relatedBrief, setRelatedBrief] = useState<Brief | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { filtered, grouped, getRelated } = useBriefFilters(data.briefs, {
    category: activeCategory,
    searchQuery,
    selectedTags,
    sort,
    timeRange,
  });

  const { permission: notifPermission, requestPermission: requestNotifPermission, newIds, clearNew } = useNotifications(data.briefs);

  // Sync preferences with state
  useEffect(() => {
    updatePreferences({ lastCategory: activeCategory });
  }, [activeCategory, updatePreferences]);

  useEffect(() => {
    updatePreferences({ lastSearchQuery: searchQuery });
  }, [searchQuery, updatePreferences]);

  // Handle export
  const handleExportJson = useCallback(() => {
    exportToJson(data, `dashboard-${new Date().toISOString().split('T')[0]}.json`);
  }, [data]);

  const handleExportCsv = useCallback(() => {
    exportToCsv(filtered.map(b => ({
      id: b.id,
      title: b.title,
      category: b.category,
      summary: b.summary,
      tags: b.tags.join('; '),
      sourceUrl: b.sourceUrl,
      publishedAt: b.publishedAt,
    })), `dashboard-${new Date().toISOString().split('T')[0]}.csv`);
  }, [filtered]);

  const handleSyncJson = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleSchemaView = useCallback(() => {
    window.open('https://github.com/LimZhenZhuo/bot-dashboards/blob/main/.github/workflows/update-data.yml', '_blank', 'noopener,noreferrer');
  }, []);

  const handleTagClick = useCallback((tag: string) => {
    setSelectedTags(prev => prev.includes(tag) 
      ? prev.filter(t => t !== tag)
      : [...prev, tag]
    );
  }, []);

  const handleClearTags = useCallback(() => {
    setSelectedTags([]);
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onSearchFocus: () => searchInputRef.current?.focus(),
    onNextItem: () => setFocusedIndex(prev => Math.min(prev + 1, filtered.length - 1)),
    onPrevItem: () => setFocusedIndex(prev => Math.max(prev - 1, 0)),
    onOpenSelected: () => {
      if (focusedIndex >= 0 && filtered[focusedIndex]) {
        window.open(filtered[focusedIndex].sourceUrl, '_blank', 'noopener,noreferrer');
      }
    },
    onToggleTheme: toggleTheme,
    onExportJson: handleExportJson,
    onExportCsv: handleExportCsv,
    onRefresh: refresh,
    onShowHelp: () => setShowShortcuts(true),
  });

  // Ctrl+K opens the command palette
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Reset focused index when filters change
  useEffect(() => {
    setFocusedIndex(-1);
  }, [activeCategory, searchQuery, selectedTags, sort, timeRange]);

  const paletteActions = useMemo(() => [
    { id: 'view-digest', label: 'Back to digest', icon: 'analytics' as const, run: () => setMainView('digest') },
    { id: 'view-analytics', label: 'Open analytics', icon: 'analytics' as const, run: () => setMainView('analytics') },
    { id: 'view-archive', label: 'Open archive', icon: 'archive' as const, run: () => setMainView('archive') },
    { id: 'view-bookmarks', label: 'Open bookmarks', icon: 'bookmarks' as const, run: () => setMainView('bookmarks') },
    { id: 'toggle-theme', label: 'Toggle dark / light theme', hint: 'Ctrl+T', icon: 'theme' as const, run: toggleTheme },
    { id: 'refresh', label: 'Refresh data', hint: 'Ctrl+R', icon: 'refresh' as const, run: refresh },
    { id: 'export-json', label: 'Export as JSON', hint: 'Ctrl+E', icon: 'export' as const, run: handleExportJson },
    { id: 'export-csv', label: 'Export as CSV', hint: 'Ctrl+Shift+E', icon: 'export' as const, run: handleExportCsv },
  ], [toggleTheme, refresh, handleExportJson, handleExportCsv]);

  if (loading && data.briefs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="aurora-bg" aria-hidden="true" />
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="aurora-bg" aria-hidden="true" />
      <div className="dot-grid" aria-hidden="true" />
      <ReadingProgress />
      <SEO
        title="Live Dashboards - Curated Tech / Research Digest"
        description="Auto-updated curated tech and research digest with latest AI, research papers, open-source releases, and benchmarks."
        url="https://limzhenzhuo.github.io/bot-dashboards/"
      />
      <Header
        meta={data.meta}
        onRefresh={refresh}
        onExportJson={handleExportJson}
        onExportCsv={handleExportCsv}
        onSchemaView={handleSchemaView}
        onSyncJson={handleSyncJson}
        onToggleBookmarks={() => setMainView(mainView === 'bookmarks' ? 'digest' : 'bookmarks')}
        showBookmarks={mainView === 'bookmarks'}
        onOpenPalette={() => setShowPalette(true)}
        onOpenAnalytics={() => setMainView(mainView === 'analytics' ? 'digest' : 'analytics')}
        onOpenArchive={() => setMainView(mainView === 'archive' ? 'digest' : 'archive')}
        notifPermission={notifPermission}
        notifCount={newIds.length}
        onRequestNotifications={requestNotifPermission}
        onClearNotifications={clearNew}
      />
      {mainView === 'digest' && (
        <>
          <StatsBar stats={data.stats} />
          <FeaturedCard featured={data.featured} />
          <SearchFilter
            categories={data.categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            allTags={allTags}
            selectedTags={selectedTags}
            onTagToggle={handleTagClick}
            onClearTags={handleClearTags}
            resultsCount={filtered.length}
            sort={sort}
            onSortChange={setSort}
            timeRange={timeRange}
            onTimeRangeChange={setTimeRange}
            view={view}
            onViewChange={setView}
          />
          <BriefsGrid
            briefs={filtered}
            onTagClick={handleTagClick}
            searchQuery={searchQuery}
            onShowRelated={setRelatedBrief}
            view={view}
            groups={grouped}
          />
          <Footer meta={data.meta} isUsingFallback={isUsingFallback} />
        </>
      )}
      {mainView === 'bookmarks' && <BookmarksView />}
      {mainView === 'analytics' && <AnalyticsView briefs={data.briefs} stats={data.stats} />}
      {mainView === 'archive' && (
        <ArchiveView onOpenBrief={(url) => window.open(url, '_blank', 'noopener,noreferrer')} />
      )}
      <CommandPalette
        isOpen={showPalette}
        onClose={() => setShowPalette(false)}
        briefs={data.briefs}
        actions={paletteActions}
        onSelectBrief={(brief) => window.open(brief.sourceUrl, '_blank', 'noopener,noreferrer')}
      />
      {relatedBrief && (
        <RelatedBriefsModal
          brief={relatedBrief}
          related={getRelated(relatedBrief)}
          onClose={() => setRelatedBrief(null)}
          onTagClick={handleTagClick}
        />
      )}
      <PWAInstallPrompt />
      <KeyboardShortcutsHelp isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </div>
  );
}

export default App;
