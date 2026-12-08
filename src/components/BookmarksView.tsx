import { useState } from 'react';
import { BriefCard } from './BriefCard';
import { useBookmarks } from '../hooks/useBookmarks';

export function BookmarksView() {
  const { bookmarks } = useBookmarks();
  const [searchQuery, setSearchQuery] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filteredBookmarks = bookmarks.filter(brief => 
    brief.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    brief.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    brief.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
    brief.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (bookmarks.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="rounded-xl border-2 border-dashed border-border bg-background/50 p-12">
          <svg className="mx-auto h-16 w-16 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 3a2.828 2.828 0 114.243 0 2.828 2.828 0 01-4.243 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.09 11.53a4.48 4.48 0 010 6.94 4.5 4.5 0 00-6.364 0 4.48 4.48 0 00-6.364 0 4.48 4.48 0 00-6.364 0 4.48 4.48 0 00-6.364 0 4.48 4.48 0 00-6.364 0 4.48 4.48 0 00-6.364 0z" />
          </svg>
          <h3 className="mt-4 text-lg font-semibold text-foreground">No bookmarks yet</h3>
          <p className="mt-2 text-muted-foreground">
            Click the bookmark icon on any article to save it for later
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6" aria-labelledby="bookmarks-heading">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="bookmarks-heading" className="text-2xl font-bold text-foreground">
            Saved Articles
          </h2>
          <p className="text-sm text-muted-foreground">
            {bookmarks.length} saved article{bookmarks.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="bookmarks-search" className="sr-only">Search bookmarks</label>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                id="bookmarks-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bookmarks..."
                className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                autoComplete="off"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
          
          {bookmarks.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="flex items-center gap-2 rounded-lg border border-destructive bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/20 transition-colors"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear All
            </button>
          )}
        </div>
      </div>

      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="clear-confirm-title">
          <div className="fixed inset-0 bg-black/50 animate-fade-in" onClick={() => setShowClearConfirm(false)} aria-hidden="true" />
          <div className="relative w-full max-w-md bg-card rounded-xl border border-border shadow-xl animate-slide-up p-6">
            <h3 id="clear-confirm-title" className="text-lg font-semibold text-foreground mb-2">Clear all bookmarks?</h3>
            <p className="text-muted-foreground mb-6">This will remove all {bookmarks.length} saved articles. This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('live-dashboard-bookmarks');
                  window.location.reload();
                }}
                className="flex-1 rounded-lg border border-destructive bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {filteredBookmarks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No bookmarks match your search</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredBookmarks.map((brief, index) => (
            <BriefCard 
              key={brief.id} 
              brief={brief} 
              index={index} 
              onTagClick={() => {}} 
            />
          ))}
        </div>
      )}
    </section>
  );
}