'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// One Lenis instance for the whole site. Other components scroll through it (scrollPage) so a
// programmatic jump and the wheel never fight over the page.
let lenis = null;

export function scrollPage(top, { immediate = false } = {}) {
  if (lenis) lenis.scrollTo(top, { immediate, force: true });
  else window.scrollTo({ top, behavior: immediate ? 'instant' : 'smooth' });
}

/* Smooth (inertia) scrolling with a scroll progress bar on the top edge of the window.
   Reduced motion: Lenis tracks the wheel 1:1 and jumps are instant (respectReducedMotion);
   the bar still follows the page, without easing. */
export default function SmoothScroll() {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    lenis = new Lenis({
      autoRaf: true,
      anchors: true,             // #logo, #main: honours scroll-padding-top (the sticky header)
      autoToggle: true,          // stops while <html> is overflow:hidden (open menu, dialogs)
      allowNestedScroll: true,   // menus, dialogs and the chat panel scroll natively
      stopInertiaOnNavigate: true,
    });
    const paint = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar?.style.setProperty('scale', `${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0} 1`);
    };
    paint();
    lenis.on('scroll', paint);
    window.addEventListener('resize', paint);
    return () => {
      window.removeEventListener('resize', paint);
      lenis.destroy();
      lenis = null;
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div ref={barRef} className="scroll-progress__bar" />
    </div>
  );
}
