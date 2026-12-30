import { useEffect, useRef } from 'react';

/** How long the target is held in place once its content is ready. */
const SETTLE_MS = 3000;

/**
 * Jumps to `#id` for a section that renders after the page does, which the browser can't do by
 * itself. Jumps at once, then follows the section while content around it loads, until `ready`
 * has been true for a few seconds or the reader takes over.
 */
export function useScrollToHash(id: string, ready = true) {
  const done = useRef(false);

  useEffect(() => {
    if (done.current || window.location.hash !== `#${id}`) return;

    const jump = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    // Fires on every change of page height.
    const observer = new ResizeObserver(jump);
    observer.observe(document.body);
    // After the route's scroll-to-top and scroll restoration have run.
    const first = setTimeout(jump, 100);

    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    const release = () => {
      observer.disconnect();
      clearTimeout(first);
      events.forEach((event) => window.removeEventListener(event, stop));
    };
    function stop() {
      done.current = true;
      release();
    }
    events.forEach((event) => window.addEventListener(event, stop, { passive: true }));
    const settled = ready ? setTimeout(stop, SETTLE_MS) : undefined;

    return () => {
      clearTimeout(settled);
      release();
    };
  }, [id, ready]);
}
