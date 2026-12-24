import { useMemo } from 'react';

const GLYPHS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ<>/{}[]#$%&*+=';

/** Faint Matrix-style falling characters behind the content (dark mode only,
 *  via the .data-rain CSS which is scoped to .dark). */
export function DataRain() {
  const columns = useMemo(() => {
    const count = 14; // subtle: few columns
    return Array.from({ length: count }, (_, i) => {
      const chars = Array.from(
        { length: 12 + Math.floor(Math.random() * 10) },
        () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      ).join('');
      return {
        left: `${(i / count) * 100 + Math.random() * 4}%`,
        duration: `${9 + Math.random() * 14}s`,
        delay: `${-Math.random() * 20}s`,
        chars,
      };
    });
  }, []);

  return (
    <div className="data-rain hidden dark:block" aria-hidden="true">
      {columns.map((col, i) => (
        <span key={i} style={{ left: col.left, animationDuration: col.duration, animationDelay: col.delay }}>
          {col.chars}
        </span>
      ))}
    </div>
  );
}
