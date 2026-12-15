'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SlideProgress } from '@sebenarnya/design-system';
import ArticleCard from '@/components/ArticleCard';
import { articles, articleStatus } from '@/data/content';

const COUNT = 12; // newest fact-checks with the same verdict, in one row
const MIN_RING = 8; // a short row is repeated up to this many cards so the ring fills wide screens
const SPEED = 36; // px per second while gliding
const EASE_RATE = 5; // how quickly the glide speeds up / slows down (1/s)
const DRAG_THRESHOLD = 6; // px before a press becomes a drag (so a tap still opens a card)
const SEEK_TAU = 0.18; // s; exponential ease when a segment sends the row to a card (interruptible)

const DEFAULT_HEAD = {
  title: 'Semakan fakta terkini',
  lead: 'Setiap jawapan disahkan terus oleh kementerian dan agensi berkaitan.',
};

function pickLatest(status, exclude) {
  return articles
    .filter((a) => (!status || a.status === status) && a.slug !== exclude)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, COUNT);
}

// Repeat whole rounds so the ring never shows a gap; each copy gets its own key
function fillRing(list) {
  if (!list.length) return [];
  const rounds = list.length > 1 ? Math.ceil(MIN_RING / list.length) : 1;
  return Array.from({ length: rounds }, (_, r) => list.map((a) => ({ a, key: `${a.slug}#${r}`, copy: r > 0 }))).flat();
}

/**
 * Fact-checks under an article (`status` + `exclude`): the newest ones with the same verdict,
 * headed by `articleStatus[status].related`, in one endless, slowly gliding row of StoryMorphCards
 * (dark at rest; hover or keyboard focus turns a card into the default StoryCard).
 * - The row eases to a stop under the mouse and while keyboard focus is inside it.
 * - Pause / play button (WCAG 2.2.2); under prefers-reduced-motion it starts paused.
 * - Progress segments follow the row: the current one is the card at the left edge and fills
 *   as it glides off. A segment glides the row to that card.
 * - Touch and pen can drag the row; a tap opens the card.
 */
export default function Latest({ status, exclude }) {
  const [lead] = useState(() => pickLatest(status, exclude));
  const [ring] = useState(() => fillRing(lead));
  const head = (status && articleStatus[status]?.related) || DEFAULT_HEAD;

  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setPlaying(false);
  }, []);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  // The row reports where it is (in cards); the fill is written straight to the DOM each frame,
  // React re-renders only when the current segment changes
  const [active, setActive] = useState(0);
  const progressRef = useRef(null);
  const progress = useRef(0);
  const onProgress = useCallback((p) => {
    progress.current = p;
    const whole = Math.floor(p + 0.005); // resting on a card counts as that card, not 99.9% of the last
    setActive(whole % lead.length);
    progressRef.current?.style.setProperty('--slide-p', Math.max(0, p - whole).toFixed(4));
  }, [lead.length]);
  const seek = useRef(null);
  const goTo = (i) => {
    const n = lead.length;
    const d = ((((i - progress.current) % n) + n + n / 2) % n) - n / 2; // shortest way round, in cards
    seek.current?.(d);
  };

  if (!lead.length) return null;

  return (
    <section className="latest-checks latest-related" aria-labelledby="latest-checks-title">
      <div className="latest-checks__head">
        <h2 id="latest-checks-title" className="latest-checks__title">{head.title}</h2>
        <p className="latest-checks__lead">{head.lead}</p>
      </div>

      <GlideRow ring={ring} playingRef={playingRef} onProgress={onProgress} seekRef={seek} still={lead.length < 2} />

      {lead.length > 1 && (
        <SlideProgress
          ref={progressRef}
          className="latest-checks__controls"
          manual
          count={lead.length}
          index={active}
          onSelect={goTo}
          labels={lead.map((a, i) => `Semakan ${i + 1}: ${a.title}`)}
          label="Pilih semakan"
          playing={playing}
          onTogglePlay={() => setPlaying((p) => !p)}
        />
      )}
    </section>
  );
}

/**
 * The endless row. Each card sits on a ring: its slot (index × step) plus the shared offset,
 * wrapped into one set's width. No duplicate DOM beyond the repeated rounds, so every visible
 * card is real and interactive.
 */
function GlideRow({ ring, playingRef, onProgress, seekRef, still }) {
  const viewRef = useRef(null);
  const railRef = useRef(null);
  const st = useRef({ x: 0, v: 0, setW: 0, step: 0, hover: false, focus: false, drag: null, moved: false, reduce: false, seek: null });

  const paint = useCallback(() => {
    const s = st.current;
    const cards = railRef.current?.children;
    if (!cards || !s.setW) return;
    s.x = (((s.x % s.setW) + s.setW) % s.setW) - s.setW; // keep x in (-setW, 0]
    for (let i = 0; i < cards.length; i++) {
      const base = i * s.step;
      let pos = base + s.x;
      if (pos < -s.step) pos += s.setW; // fell off the left edge: re-enter on the right
      cards[i].style.transform = `translate3d(${pos - base}px, 0, 0)`;
    }
    onProgress(-s.x / s.step);
  }, [onProgress]);

  useEffect(() => {
    seekRef.current = (d) => {
      const s = st.current;
      if (!s.step) return;
      s.seek = (s.seek ?? 0) - d * s.step; // the row glides left: moving on = x down
      s.v = 0;
    };
    return () => { seekRef.current = null; };
  }, [seekRef]);

  const measure = useCallback(() => {
    const cards = railRef.current.children;
    const s = st.current;
    if (cards.length < 2) return;
    s.step = cards[1].offsetLeft - cards[0].offsetLeft;
    s.setW = s.step * cards.length;
    paint();
  }, [paint]);

  // Glide loop
  useEffect(() => {
    if (still) return undefined;
    const s = st.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const setReduce = () => { s.reduce = mq.matches; };
    setReduce();
    mq.addEventListener('change', setReduce);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewRef.current);

    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (s.seek !== null) {
        if (s.drag) s.seek = null; // a finger takes over
        else {
          const move = s.reduce || Math.abs(s.seek) < 0.5 ? s.seek : s.seek * (1 - Math.exp(-dt / SEEK_TAU));
          s.x += move;
          s.seek = s.seek === move ? null : s.seek - move;
          paint();
        }
      }
      const running = playingRef.current && !s.hover && !s.focus && !s.drag && s.seek === null;
      const target = running ? -SPEED : 0;
      s.v += (target - s.v) * Math.min(1, dt * EASE_RATE);
      if (Math.abs(s.v) < 0.05 && !running) s.v = 0;
      if (!s.drag && s.v) {
        s.x += s.v * dt;
        paint();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener('change', setReduce);
    };
  }, [measure, paint, playingRef, still]);

  // Drag with touch / pen (mouse users hover to stop the row)
  useEffect(() => {
    if (still) return undefined;
    const view = viewRef.current;
    const s = st.current;
    const down = (e) => {
      if (e.pointerType === 'mouse' || e.button !== 0) return;
      s.drag = { x0: e.clientX, y0: e.clientY, base: s.x, id: e.pointerId, active: false };
      s.moved = false;
    };
    const move = (e) => {
      const d = s.drag;
      if (!d) return;
      const dx = e.clientX - d.x0;
      if (!d.active) {
        if (Math.abs(e.clientY - d.y0) > Math.abs(dx)) { s.drag = null; return; } // vertical scroll wins
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        d.active = true;
        s.moved = true;
        try { view.setPointerCapture(d.id); } catch {}
      }
      s.x = d.base + dx;
      paint();
    };
    const up = () => { s.drag = null; };
    // A drag must not also open the card under the finger
    const click = (e) => {
      if (!s.moved) return;
      s.moved = false;
      e.preventDefault();
      e.stopPropagation();
    };
    view.addEventListener('pointerdown', down);
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', up);
    view.addEventListener('pointercancel', up);
    view.addEventListener('click', click, true);
    return () => {
      view.removeEventListener('pointerdown', down);
      view.removeEventListener('pointermove', move);
      view.removeEventListener('pointerup', up);
      view.removeEventListener('pointercancel', up);
      view.removeEventListener('click', click, true);
    };
  }, [paint, still]);

  // Keyboard: bring the focused card fully into view (the row holds still while focus is inside)
  const onFocus = (e) => {
    const s = st.current;
    s.focus = true;
    const el = e.target.closest('.latest-checks__slide');
    if (!el || !s.setW) return;
    const view = viewRef.current.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(viewRef.current).paddingLeft) || 0;
    if (rect.left < view.left + pad || rect.right > view.right - pad) {
      s.seek = null;
      s.x -= rect.left - (view.left + pad);
      paint();
    }
  };
  const onBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) st.current.focus = false;
  };

  return (
    <div
      className="latest-checks__track"
      ref={viewRef}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') st.current.hover = true; }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') st.current.hover = false; }}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <ul className="latest-checks__rail" ref={railRef}>
        {ring.map(({ a, key }) => (
          <li key={key} className="latest-checks__slide">
            <ArticleCard article={a} morph />
          </li>
        ))}
      </ul>
    </div>
  );
}
