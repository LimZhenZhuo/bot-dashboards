import { useEffect, useState } from 'react';

/** Terminal-style boot flicker shown once when the app first loads.
 *  Purely decorative — the CSS animation fades it out and it self-destructs
 *  from the DOM after it finishes. Dark-mode styling comes from .boot-overlay
 *  being scoped to .dark in CSS; in light mode this renders nothing. */
export function BootOverlay() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 2800);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;
  return <div className="boot-overlay hidden dark:flex" aria-hidden="true" />;
}
