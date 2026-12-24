import { CalendarDays } from 'lucide-react';
import { BriefCard } from './BriefCard';
import type { Brief } from '../types';

interface BriefsGridProps {
  briefs: Brief[];
  onTagClick: (tag: string) => void;
  searchQuery?: string;
  onShowRelated?: (brief: Brief) => void;
  view?: 'grid' | 'list';
  groups?: Array<{ label: string; briefs: Brief[] }> | null;
  /** Index of the brief highlighted by j/k keyboard navigation */
  focusedIndex?: number;
  /** Predicate marking briefs that arrived since the last visit */
  isNew?: (id: string) => boolean;
  /** Predicate marking briefs the user has already opened */
  isRead?: (id: string) => boolean;
  /** Opens a brief (marks it read and opens the source URL) */
  onOpen?: (brief: Brief) => void;
}

export function BriefsGrid({
  briefs,
  onTagClick,
  searchQuery = '',
  onShowRelated,
  view = 'grid',
  groups = null,
  focusedIndex = -1,
  isNew,
  isRead,
  onOpen,
}: BriefsGridProps) {
  if (briefs.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="rounded-xl border-2 border-dashed border-border bg-background/50 p-12">
          <p className="text-lg text-muted-foreground">No briefs match your filters</p>
          <p className="mt-2 text-sm text-muted-foreground">Try adjusting your search or category selection</p>
        </div>
      </div>
    );
  }

  const gridClass = view === 'list'
    ? 'grid grid-cols-1 gap-3'
    : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  const renderCards = (items: Brief[], offset = 0) =>
    items.map((brief, index) => (
      <BriefCard
        key={brief.id}
        brief={brief}
        index={offset + index}
        onTagClick={onTagClick}
        searchQuery={searchQuery}
        onShowRelated={onShowRelated}
        variant={view}
        isFocused={focusedIndex === offset + index}
        isNew={isNew?.(brief.id)}
        isRead={isRead?.(brief.id)}
        onOpen={onOpen}
      />
    ));

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6" aria-labelledby="briefs-heading">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="briefs-heading" className="text-xl font-semibold text-foreground">
          Latest Briefs
        </h2>
        <span className="text-sm text-muted-foreground">
          {briefs.length} brief{briefs.length !== 1 ? 's' : ''}
        </span>
      </div>

      {groups ? (
        <div className="space-y-6">
          {(() => {
            let offset = 0;
            return groups.map(group => {
              const currentOffset = offset;
              offset += group.briefs.length;
              return (
                <div key={group.label}>
                  <div className="mb-3 flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                      {group.label}
                    </h3>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {group.briefs.length}
                    </span>
                    <div className="ml-2 h-px flex-1 bg-border" aria-hidden="true" />
                  </div>
                  <div className={gridClass}>
                    {renderCards(group.briefs, currentOffset)}
                  </div>
                </div>
              );
            });
          })()}
        </div>
      ) : (
        <div className={gridClass}>
          {renderCards(briefs)}
        </div>
      )}
    </section>
  );
}