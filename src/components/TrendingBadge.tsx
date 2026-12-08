import { Flame } from 'lucide-react';
import { cn } from '../lib/utils';

interface TrendingBadgeProps {
  isTrending?: boolean;
  trendingScore?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function TrendingBadge({ isTrending = false, trendingScore, size = 'md' }: TrendingBadgeProps) {
  if (!isTrending) return null;

  const sizeClasses = {
    sm: 'px-1.5 py-0.5 text-xs',
    md: 'px-2 py-1 text-xs',
    lg: 'px-2.5 py-1 text-sm',
  };

  const iconSize = {
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-amber-50 font-medium animate-pulse-subtle',
        sizeClasses[size]
      )}
      title={`Trending score: ${trendingScore}`}
      aria-label="Trending article"
    >
      <Flame className={cn(iconSize[size], 'animate-flicker')} aria-hidden="true" />
      Trending
    </span>
  );
}