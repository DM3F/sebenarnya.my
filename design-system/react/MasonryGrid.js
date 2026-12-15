'use client';

import { useEffect, useRef } from 'react';

const TILT_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/**
 * MasonryGrid — photos of mixed heights in balanced columns (portal: Berita dan Galeri). Columns: 4,
 * then 3 (≤1280), 2 (≤900), 1 (≤600); override with --masonry-columns on a parent selector.
 * Order runs across: each item goes to the shortest column so far (leftmost on a tie), so the
 * first row holds the first items, the column ends stay even, and adding items (a "show more"
 * button) never moves the ones already there. DOM order = reading order. JS places each item on a
 * 1px row grid by its height; without JS it falls back to CSS columns (order runs down each column).
 *   items · renderItem(item, i) · getKey(item, i) (default: item.id ?? item.key ?? i)
 *   label: accessible name of the list
 *   tilt (default true): the item leans toward the pointer, at most `tiltMax` degrees (default 4).
 *     Fine pointers only; off with reduced motion. Composite-only (transform).
 *   reveal (default false): items fade and rise in once, `stagger` ms apart, when the grid is
 *     first seen, and items added later do the same (docs/design.md › Motion). Content stays
 *     visible without JS and with reduced motion.
 * Press scales the item (--press-scale). No shadows: the photo sits flat on the page.
 */
export default function MasonryGrid({
  items = [], renderItem, getKey, label, tilt = true, tiltMax = 4, reveal = false, stagger = 50, className = '',
}) {
  const ref = useRef(null);
  const seen = useRef(items.length);
  const enterFrom = reveal && items.length > seen.current ? seen.current : null;

  useEffect(() => {
    const el = ref.current;
    if (!el || !reveal || !('IntersectionObserver' in window)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.dataset.reveal = 'pending';
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dataset.reveal = 'shown';
      io.disconnect();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [reveal]);

  // Items added after the first render enter like the reveal: start hidden, drop the flag a frame later.
  useEffect(() => {
    const el = ref.current;
    if (items.length > seen.current && el) {
      let f2 = 0;
      const f1 = requestAnimationFrame(() => {
        f2 = requestAnimationFrame(() => el.querySelectorAll('[data-enter]').forEach((li) => li.removeAttribute('data-enter')));
      });
      seen.current = items.length;
      return () => { cancelAnimationFrame(f1); cancelAnimationFrame(f2); };
    }
    seen.current = items.length;
  }, [items.length]);

  // Layout: column = the shortest so far, row span = the item's height (+ gap) on a 1px row grid.
  useEffect(() => {
    const el = ref.current;
    if (!el || !('ResizeObserver' in window)) return;
    let frame = 0;
    const layout = () => {
      frame = 0;
      el.dataset.layout = 'grid';
      const cs = getComputedStyle(el);
      const n = Math.max(1, parseInt(cs.getPropertyValue('--masonry-columns'), 10) || 1);
      const gap = parseFloat(cs.columnGap) || 0;
      const heights = new Array(n).fill(0);
      [...el.children].forEach((li) => {
        const span = Math.ceil((li.firstElementChild?.offsetHeight ?? 0) + gap);
        const c = heights.indexOf(Math.min(...heights)); // shortest column, leftmost on a tie
        li.style.gridColumn = String(c + 1);
        li.style.gridRowEnd = `span ${span}`;
        heights[c] += span;
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(layout); };
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    [...el.children].forEach((li) => li.firstElementChild && ro.observe(li.firstElementChild));
    layout();
    return () => { ro.disconnect(); cancelAnimationFrame(frame); };
  }, [items.length]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !tilt) return;
    const mq = matchMedia(TILT_QUERY);
    let frame = 0;
    let target = null;
    let point = null;

    const paint = () => {
      frame = 0;
      if (!target) return;
      if (!point) {
        target.style.removeProperty('--tilt-x');
        target.style.removeProperty('--tilt-y');
        return;
      }
      const r = target.getBoundingClientRect();
      const x = (point.x - r.left) / r.width - 0.5; // -0.5 … 0.5
      const y = (point.y - r.top) / r.height - 0.5;
      target.style.setProperty('--tilt-x', `${(-y * 2 * tiltMax).toFixed(2)}deg`);
      target.style.setProperty('--tilt-y', `${(x * 2 * tiltMax).toFixed(2)}deg`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };

    const onMove = (e) => {
      if (!mq.matches || e.pointerType !== 'mouse') return;
      const item = e.target.closest('.ui-masonry__tilt');
      if (item !== target && target) {
        target.style.removeProperty('--tilt-x');
        target.style.removeProperty('--tilt-y');
      }
      target = item;
      point = item ? { x: e.clientX, y: e.clientY } : null;
      schedule();
    };
    const onLeave = () => { point = null; schedule(); };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    };
  }, [tilt, tiltMax]);

  return (
    <ul
      ref={ref}
      className={`ui-masonry ${className}`.trim()}
      aria-label={label}
      data-tilt={tilt ? '' : undefined}
      style={{ '--masonry-stagger': `${stagger}ms` }}
    >
      {items.map((item, i) => (
        <li
          className="ui-masonry__item"
          key={getKey ? getKey(item, i) : item?.id ?? item?.key ?? i}
          data-enter={enterFrom !== null && i >= enterFrom ? '' : undefined}
          style={{ '--i': enterFrom !== null && i >= enterFrom ? i - enterFrom : i }}
        >
          <div className="ui-masonry__tilt">{renderItem(item, i)}</div>
        </li>
      ))}
    </ul>
  );
}
