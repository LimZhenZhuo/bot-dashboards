import { useState, useCallback, useRef, useEffect } from 'react';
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
import { useDashboardData } from './hooks/useDashboardData';
import { useTheme } from './hooks/useTheme';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useUserPreferences } from './hooks/useUserPreferences';
import { exportToJson, exportToCsv } from './lib/utils';
import type { CategoryId } from './types';

function App() {
  const { theme: _theme } = useTheme();
  const { preferences, updatePreferences } = useUserPreferences();
  const {
    data,
    loading,
    refresh,
    filteredBriefs,
    allTags,
    isUsingFallback,
  } = useDashboardData();

  const [activeCategory, setActiveCategory] = useState<CategoryId>((preferences.lastCategory as CategoryId) || 'all');
  const [searchQuery, setSearchQuery] = useState(preferences.lastSearchQuery || '');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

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
    const briefs = filteredBriefs(activeCategory, searchQuery, selectedTags);
    exportToCsv(briefs.map(b => ({
      id: b.id,
      title: b.title,
      category: b.category,
      summary: b.summary,
      tags: b.tags.join('; '),
      sourceUrl: b.sourceUrl,
      publishedAt: b.publishedAt,
    })), `dashboard-${new Date().toISOString().split('T')[0]}.csv`);
  }, [activeCategory, searchQuery, selectedTags]);

  const handleSyncJson = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleSchemaView = useCallback(() => {
    window.open('https://github.com/your-org/your-repo/blob/main/.github/workflows/update-data.yml', '_blank', 'noopener,noreferrer');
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

  const briefs = filteredBriefs(activeCategory, searchQuery, selectedTags);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onSearchFocus: () => searchInputRef.current?.focus(),
    onNextItem: () => setFocusedIndex(prev => Math.min(prev + 1, briefs.length - 1)),
    onPrevItem: () => setFocusedIndex(prev => Math.max(prev - 1, 0)),
    onOpenSelected: () => {
      if (focusedIndex >= 0 && briefs[focusedIndex]) {
        window.open(briefs[focusedIndex].sourceUrl, '_blank', 'noopener,noreferrer');
      }
    },
    onToggleTheme: () => document.documentElement.classList.toggle('dark'),
    onExportJson: handleExportJson,
    onExportCsv: handleExportCsv,
    onRefresh: refresh,
    onShowHelp: () => setShowShortcuts(true),
  });

  // Reset focused index when filters change
  useEffect(() => {
    setFocusedIndex(-1);
  }, [activeCategory, searchQuery, selectedTags]);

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
        onToggleBookmarks={() => setShowBookmarks(!showBookmarks)}
        showBookmarks={showBookmarks}
      />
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
        resultsCount={briefs.length}
      />
      {showBookmarks ? (
        <BookmarksView />
      ) : (
        <>
          <BriefsGrid briefs={briefs} onTagClick={handleTagClick} />
          <Footer meta={data.meta} isUsingFallback={isUsingFallback} />
        </>
      )}
      <PWAInstallPrompt />
      <KeyboardShortcutsHelp isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </div>
  );
}

export default App;
