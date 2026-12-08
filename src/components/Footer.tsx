import { GitBranch, Bot, Heart, Zap } from 'lucide-react';
import { formatDate } from '../lib/utils';
import type { Meta } from '../types';
import { NewsletterSignup } from './NewsletterSignup';

interface FooterProps {
  meta: Meta;
  isUsingFallback: boolean;
}

export function Footer({ meta, isUsingFallback }: FooterProps) {
  return (
    <footer className="border-t border-border/50 bg-background/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Bot className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Auto-updated by Bot</span>
            <span aria-hidden="true">·</span>
            <time dateTime={meta.lastUpdated}>
              Last sync: {formatDate(meta.lastUpdated)}
            </time>
            {isUsingFallback && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-500">Using sample data</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="View on GitHub"
            >
              <GitBranch className="h-5 w-5" />
            </a>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              Made with
              <Heart className="h-3 w-3 text-pink-500" aria-hidden="true" />
              <Zap className="h-3 w-3 text-amber-500" aria-hidden="true" />
              React + Vite + Tailwind
            </span>
          </div>
        </div>
        
        {/* Newsletter Signup */}
        <div className="mt-8 w-full">
          <NewsletterSignup position="footer" />
        </div>
      </div>
    </footer>
  );
}