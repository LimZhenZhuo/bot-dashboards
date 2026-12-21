import { BriefCard } from './BriefCard';
import type { Brief } from '../types';

interface BriefsGridProps {
  briefs: Brief[];
  onTagClick: (tag: string) => void;
}

export function BriefsGrid({ briefs, onTagClick }: BriefsGridProps) {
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {briefs.map((brief, index) => (
          <BriefCard key={brief.id} brief={brief} index={index} onTagClick={onTagClick} />
        ))}
      </div>
    </section>
  );
}