import { Bookmark, BookmarkCheck } from 'lucide-react';
import { cn } from '../lib/utils';
import { useBookmarks } from '../hooks/useBookmarks';
import type { Brief } from '../types';

interface BookmarkButtonProps {
  brief: Brief;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  onToggle?: () => void;
  isBookmarked?: boolean;
}

export function BookmarkButton({ 
  brief, 
  size = 'md', 
  showLabel = false,
  onToggle,
  isBookmarked: isBookmarkedProp
}: BookmarkButtonProps) {
  const { toggleBookmark, isBookmarked } = useBookmarks();
  const isBookmarkedState = isBookmarkedProp ?? isBookmarked(brief.id);

  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-2.5',
  };

  const iconSize = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  const handleClick = () => {
    if (onToggle) {
      onToggle();
    } else {
      toggleBookmark(brief);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        'relative flex items-center justify-center rounded-lg transition-colors',
        'text-muted-foreground hover:text-foreground hover:bg-accent',
        isBookmarkedState && 'text-amber-500',
        sizeClasses[size]
      )}
      aria-label={isBookmarkedState ? 'Remove bookmark' : 'Add bookmark'}
      aria-pressed={isBookmarkedState}
    >
      {isBookmarkedState ? (
        <BookmarkCheck className={cn(iconSize[size], 'fill-current')} />
      ) : (
        <Bookmark className={iconSize[size]} />
      )}
      {showLabel && (
        <span className="ml-1 text-xs font-medium">
          {isBookmarkedState ? 'Saved' : 'Save'}
        </span>
      )}
    </button>
  );
}