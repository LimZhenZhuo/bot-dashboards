import type { Meta, Stats } from '../types';

interface StatusTickerProps {
  meta: Meta;
  stats: Stats;
}

/** Scrolling marquee strip under the header with live dashboard stats.
 *  Pauses on hover. Dark-mode styling comes from .status-ticker CSS. */
export function StatusTicker({ meta, stats }: StatusTickerProps) {
  const items = [
    `BRIEFS: ${stats.totalBriefs}`,
    `RESEARCH: ${stats.researchPapers}`,
    `OSS: ${stats.openSourceReleases}`,
    `TOOLS: ${stats.actionableTools}`,
    `LAST SYNC: ${new Date(meta.lastUpdated).toLocaleString()}`,
    `SOURCE: ${meta.source}`,
    `SCHEMA: v${meta.schemaVersion}`,
  ];
  const text = items.join('  ///  ');

  return (
    <div className="status-ticker" aria-hidden="true">
      <div className="ticker-track font-terminal py-1 text-[11px] tracking-wider text-muted-foreground">
        {/* Duplicated track for a seamless -50% scroll loop */}
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
