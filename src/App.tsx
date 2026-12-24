import { useState, useCallback, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FeaturedCard } from './components/FeaturedCard';
import { Footer } from './components/Footer';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { KeyboardShortcutsHelp } from './components/KeyboardShortcutsHelp';
import { BookmarksView } from './components/BookmarksView';
import { SEO } from './components/SEO';
import { ReadingProgress } from './components/ReadingProgress';
import { CommandPalette } from './components/CommandPalette';
import { AnalyticsView } from './components/AnalyticsView';
import { ArchiveView } from './components/ArchiveView';
import { TopToolsView } from './components/TopToolsView';
import { SkillFinderView } from './components/SkillFinderView';
import { VibeCodingGuideView } from './components/VibeCodingGuideView';
import { Sidebar, SIDEBAR_ITEMS } from './components/Sidebar';
import { PersonalDashboardView } from './components/PersonalDashboardView';
import { DailySummaryCard } from './components/DailySummaryCard';
import { FieldNewsSection } from './components/FieldNewsSection';
import { DataRain } from './components/DataRain';
import { BootOverlay } from './components/BootOverlay';
import { StatusTicker } from './components/StatusTicker';
import { SearchFilter } from './components/SearchFilter';
import { BriefsGrid } from './components/BriefsGrid';
import { RelatedBriefsModal } from './components/RelatedBriefsModal';
import { useDashboardData } from './hooks/useDashboardData';
import { useTheme } from './hooks/useTheme';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useUserPreferences } from './hooks/useUserPreferences';
import { useNotifications } from './hooks/useNotifications';
import { useReadBriefs } from './hooks/useReadBriefs';
import { useBriefFilters, type SortOption, type TimeRange } from './hooks/useBriefFilters';
import { exportToJson, exportToCsv } from './lib/utils';
import type { Brief, CategoryId, MainView } from './types';

/** Category ids that can arrive via ?category= deep links (PWA shortcuts). */
const CATEGORY_IDS: CategoryId[] = ['all', 'ai-models', 'research-papers', 'open-source-dev', 'benchmarks', 'security', 'tech-news', 'developer-articles'];

function App() {
  const { theme: _theme } = useTheme();
  const { preferences, updatePreferences } = useUserPreferences();
  const {
    data,
    loading,
    error,
    refresh,
    isUsingFallback,
    allTags,
  } = useDashboardData();

  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [mainView, setMainView] = useState<MainView>(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('view') as MainView | null;
    // A ?category= deep link (PWA shortcuts) opens the digest directly
    if (params.has('category')) return 'digest';
    return fromUrl && SIDEBAR_ITEMS.some(item => item.id === fromUrl) ? fromUrl : 'personal';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeCategory, setActiveCategory] = useState<CategoryId>(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('category') as CategoryId | null;
    return fromUrl && CATEGORY_IDS.includes(fromUrl)
      ? fromUrl
      : (preferences.lastCategory as CategoryId) || 'all';
  });
  const [searchQuery, setSearchQuery] = useState(preferences.lastSearchQuery || '');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>('newest');
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [relatedBrief, setRelatedBrief] = useState<Brief | null>(null);

  const handleNavigate = useCallback((view: MainView) => {
    setMainView(view);
  }, []);

  const { readIds, markRead, markManyRead, isRead } = useReadBriefs();

  const { filtered, grouped, getRelated } = useBriefFilters(data.briefs, {
    category: activeCategory,
    searchQuery,
    selectedTags,
    sort,
    timeRange,
    unreadOnly,
    readIds,
  });

  const { permission: notifPermission, requestPermission: requestNotifPermission, newIds, clearNew, isNew } = useNotifications(data.briefs);

  // Sync preferences with state
  useEffect(() => {
    updatePreferences({ lastCategory: activeCategory });
  }, [activeCategory, updatePreferences]);

  useEffect(() => {
    updatePreferences({ lastSearchQuery: searchQuery });
  }, [searchQuery, updatePreferences]);

  // Keep the URL in sync with the active view (?view=…) so views are
  // shareable/bookmarkable and PWA shortcuts land on the right tab.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (mainView === 'personal') {
      url.searchParams.delete('view');
    } else {
      url.searchParams.set('view', mainView);
    }
    window.history.replaceState(null, '', url);
  }, [mainView]);

  // Handle export
  const handleExportJson = useCallback(() => {
    exportToJson(data, `dashboard-${new Date().toISOString().split('T')[0]}.json`);
  }, [data]);

  const handleExportCsv = useCallback(() => {
    exportToCsv(data.briefs.map(b => ({
      id: b.id,
      title: b.title,
      category: b.category,
      summary: b.summary,
      tags: b.tags.join('; '),
      sourceUrl: b.sourceUrl,
      publishedAt: b.publishedAt,
    })), `dashboard-${new Date().toISOString().split('T')[0]}.csv`);
  }, [data.briefs]);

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

  // Apply a saved filter preset
  const handleApplyPreset = useCallback((preset: { category: string; searchQuery: string; selectedTags: string[] }) => {
    setActiveCategory(preset.category as CategoryId);
    setSearchQuery(preset.searchQuery);
    setSelectedTags(preset.selectedTags);
  }, []);

  // Open a brief and mark it read
  const openBrief = useCallback((brief: Brief) => {
    markRead(brief.id);
    window.open(brief.sourceUrl, '_blank', 'noopener,noreferrer');
  }, [markRead]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onSearchFocus: () => {
      // The search input lives inside SearchFilter with id="search"
      const input = document.getElementById('search') as HTMLInputElement | null;
      input?.focus();
      input?.select();
    },
    onNextItem: () => setFocusedIndex(prev => Math.min(prev + 1, filtered.length - 1)),
    onPrevItem: () => setFocusedIndex(prev => Math.max(prev - 1, 0)),
    onOpenSelected: () => {
      if (focusedIndex >= 0 && filtered[focusedIndex]) {
        openBrief(filtered[focusedIndex]);
      }
    },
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

  const paletteActions = useMemo(() => [
    { id: 'view-personal', label: 'Open my dashboard', icon: 'analytics' as const, run: () => setMainView('personal') },
    { id: 'view-digest', label: 'Back to digest', icon: 'analytics' as const, run: () => setMainView('digest') },
    { id: 'view-top-tools', label: 'Open top skills & MCP', icon: 'analytics' as const, run: () => setMainView('top-tools') },
    { id: 'view-skill-finder', label: 'Open skill finder', icon: 'analytics' as const, run: () => setMainView('skill-finder') },
    { id: 'view-vibe-guide', label: 'Open how to vibe coding guide', icon: 'analytics' as const, run: () => setMainView('vibe-guide') },
    { id: 'view-analytics', label: 'Open analytics', icon: 'analytics' as const, run: () => setMainView('analytics') },
    { id: 'view-archive', label: 'Open archive', icon: 'archive' as const, run: () => setMainView('archive') },
    { id: 'view-bookmarks', label: 'Open bookmarks', icon: 'bookmarks' as const, run: () => setMainView('bookmarks') },
    { id: 'refresh', label: 'Refresh data', hint: 'Ctrl+R', icon: 'refresh' as const, run: refresh },
    { id: 'export-json', label: 'Export as JSON', hint: 'Ctrl+E', icon: 'export' as const, run: handleExportJson },
    { id: 'export-csv', label: 'Export as CSV', hint: 'Ctrl+Shift+E', icon: 'export' as const, run: handleExportCsv },
  ], [refresh, handleExportJson, handleExportCsv]);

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
    <div className="scanlines min-h-screen flex flex-col bg-background">
      <BootOverlay />
      <div className="aurora-bg" aria-hidden="true" />
      <div className="dot-grid" aria-hidden="true" />
      <div className="grid-floor hidden dark:block" aria-hidden="true" />
      <DataRain />
      <ReadingProgress />
      <SEO
        title="Live Dashboards - Curated Tech / Research Digest"
        description="Auto-updated curated tech and research digest with latest AI, research papers, open-source releases, and benchmarks."
        url="https://limzhenzhuo.github.io/bot-dashboards/"
      />
      <Header
        onRefresh={refresh}
        onExportJson={handleExportJson}
        onExportCsv={handleExportCsv}
        onSchemaView={handleSchemaView}
        onSyncJson={handleSyncJson}
        onToggleBookmarks={() => setMainView(mainView === 'bookmarks' ? 'personal' : 'bookmarks')}
        showBookmarks={mainView === 'bookmarks'}
        onOpenPalette={() => setShowPalette(true)}
        onOpenSidebar={() => setSidebarOpen(true)}
        notifPermission={notifPermission}
        notifCount={newIds.length}
        onRequestNotifications={requestNotifPermission}
        onClearNotifications={clearNew}
      />
      <StatusTicker meta={data.meta} stats={data.stats} />
      <div className="flex flex-1">
        <Sidebar
          activeView={mainView}
          onNavigate={handleNavigate}
          mobileOpen={sidebarOpen}
          onMobileClose={() => setSidebarOpen(false)}
        />
        <main className="min-w-0 flex-1">
      {error && (
        <div
          className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8"
          role="alert"
        >
          <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <span>
              Couldn't refresh data ({error}). Showing the last loaded digest.
            </span>
            <button
              onClick={refresh}
              className="shrink-0 rounded-lg border border-destructive/40 px-3 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20"
            >
              Retry
            </button>
          </div>
        </div>
      )}
      {mainView === 'personal' && (
        <PersonalDashboardView briefs={data.briefs} stats={data.stats} topTools={data.topTools ?? []} />
      )}
      {mainView === 'digest' && (
        <>
          {data.dailySummary && <DailySummaryCard summary={data.dailySummary} />}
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
            onApplyPreset={handleApplyPreset}
            unreadOnly={unreadOnly}
            onUnreadOnlyChange={setUnreadOnly}
            unreadCount={data.briefs.filter(b => !readIds.has(b.id)).length}
            onMarkAllRead={() => markManyRead(filtered.map(b => b.id))}
          />
          <BriefsGrid
            briefs={filtered}
            onTagClick={handleTagClick}
            searchQuery={searchQuery}
            onShowRelated={setRelatedBrief}
            view={view}
            groups={grouped}
            focusedIndex={focusedIndex}
            isNew={isNew}
            isRead={isRead}
            onOpen={openBrief}
          />
          <FieldNewsSection items={data.fieldNews ?? []} />
          <Footer meta={data.meta} isUsingFallback={isUsingFallback} />
        </>
      )}
      {mainView === 'bookmarks' && <BookmarksView />}
      {mainView === 'analytics' && <AnalyticsView briefs={data.briefs} stats={data.stats} />}
      {mainView === 'archive' && (
        <ArchiveView onOpenBrief={(url) => window.open(url, '_blank', 'noopener,noreferrer')} />
      )}
      {mainView === 'top-tools' && <TopToolsView tools={data.topTools ?? []} />}
      {mainView === 'skill-finder' && <SkillFinderView />}
      {mainView === 'vibe-guide' && <VibeCodingGuideView promptResources={data.promptResources ?? []} />}
        </main>
      </div>
      <CommandPalette
        isOpen={showPalette}
        onClose={() => setShowPalette(false)}
        briefs={data.briefs}
        actions={paletteActions}
        onSelectBrief={(brief) => window.open(brief.sourceUrl, '_blank', 'noopener,noreferrer')}
      />
      <PWAInstallPrompt />
      <KeyboardShortcutsHelp isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
      {relatedBrief && (
        <RelatedBriefsModal
          brief={relatedBrief}
          related={getRelated(relatedBrief)}
          onClose={() => setRelatedBrief(null)}
          onTagClick={handleTagClick}
        />
      )}
    </div>
  );
}

export default App;
