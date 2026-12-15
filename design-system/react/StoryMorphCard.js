'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Verdict from './Verdict';

/**
 * StoryMorphCard — a fact-check card with two faces (portal: "Dakwaan … lain" under an article).
 *
 * At rest it is dark: the photo fills the card, the verdict sits at the top, and the date and title
 * sit at the bottom in white (no agency mark). Hover it with a mouse, or reach it with the keyboard,
 * and it becomes the default StoryCard (card): the photo insets into its 280-high frame, the agency
 * mark fades in at the photo's bottom-left corner, and the verdict, date and title settle under the
 * photo in ink.
 * On touch there is no hover: the card stays dark and a tap opens the story.
 *
 * How the morph works (after the "reading morph card" pattern): both faces are laid out for real as
 * hidden ghost layouts; their boxes are measured and every live layer travels between its two boxes
 * on one critically damped spring (no overshoot, reversible mid-way). Only the frame changes size;
 * text only moves (both faces use the same type role and width, so no line rewraps). Each line of
 * text carries two inks with the same geometry, white and ink, cut at the frame's bottom edge, so the
 * part over the photo is white and the part on the card is ink: never grey, never low contrast.
 * Reduced motion: the card switches faces at once.
 *
 *   href · title · image: <img> props · alt · verdict: { type, label } · date (ISO) · dateLabel
 *   source (shown before the date) · mediaExtra: the agency mark (open face only, photo corner)
 *   headingLevel: 3 (default) · linkAs: the link component (e.g. next/link), default <a>
 *   open: force a face (true = card, false = dark); leave it out for hover / focus.
 */

const OMEGA = 6; // spring stiffness (1/s): about 0.7s to settle

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (x, a, b) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lead = (p, k) => 1 - Math.pow(1 - clamp01(p), k); // reaches its end before p does
// One exact step of a critically damped spring toward target.
function springStep(x, v, target, omega, dt) {
  const d = x - target;
  const c = v + omega * d;
  const e = Math.exp(-omega * dt);
  return [target + (d + c * dt) * e, (c - omega * (d + c * dt)) * e];
}
// Clip insets for a line box (top y, height h) cut at the frame's bottom edge fb.
function inkCut(y, h, fb) {
  const cut = Math.min(Math.max(fb - y, 0), h);
  return [h - cut, cut]; // [white ink bottom inset, ink top inset]
}

export default function StoryMorphCard({
  href, title, image, alt = '', verdict, date, dateLabel, source, mediaExtra,
  headingLevel = 3, linkAs: LinkTag = 'a', open, className = '',
}) {
  const Heading = `h${headingLevel}`;
  const cardRef = useRef(null);
  const restRef = useRef(null);
  const cardFaceRef = useRef(null);
  const live = useRef({});
  const geo = useRef(null);
  const anim = useRef({ m: open ? 1 : 0, v: 0, raf: 0, last: 0, reduced: false });
  const targetM = useRef(open ? 1 : 0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const isOpen = open ?? (hovered || focused);

  const meta = (
    <>
      {source && <>{source}, </>}
      {date ? <time dateTime={date}>{dateLabel ?? date}</time> : dateLabel}
    </>
  );

  // Draw one frame from the spring value.
  const draw = useCallback(() => {
    const g = geo.current;
    const L = live.current;
    if (!g) return;
    const m = smooth(anim.current.m, 0, 1);
    const mf = lead(m, 1.5); // the frame leads a little, the text more,
    const mt = lead(m, 2.4); // so the text is clear of the frame's edge early
    const at = (p, k) => ({ x: lerp(p[0].x, p[1].x, k), y: lerp(p[0].y, p[1].y, k), w: lerp(p[0].w, p[1].w, k), h: lerp(p[0].h, p[1].h, k) });
    const place = (el, b) => { if (el) el.style.transform = `translate3d(${b.x}px,${b.y}px,0)`; };
    const ink = (el, b, fb) => {
      if (!el) return;
      const [l, d] = inkCut(b.y, b.h, fb);
      el.children[0].style.clipPath = `inset(0 -8px ${l}px -8px)`;
      el.children[1].style.clipPath = `inset(${d}px -8px 0 -8px)`;
    };

    const f = at(g.frame, mf);
    const fb = f.y + f.h;
    if (L.frame) {
      place(L.frame, f);
      L.frame.style.width = `${f.w}px`;
      L.frame.style.height = `${f.h}px`;
      L.frame.style.borderRadius = `${lerp(g.radius[0], g.radius[1], mf)}px`;
    }
    if (L.scrim) L.scrim.style.opacity = String(1 - smooth(m, 0, 0.6));
    if (L.mark && g.mark) {
      // The mark rides with the photo's corner and fades in once the photo has mostly settled
      place(L.mark, { x: g.mark.x + (f.x - g.frame[1].x), y: g.mark.y + (f.y + f.h - g.frame[1].y - g.frame[1].h) });
      L.mark.style.opacity = String(smooth(m, 0.55, 1));
    }
    if (L.verdict) place(L.verdict, at(g.verdict, mt));
    const d = at(g.meta, mt);
    place(L.meta, d);
    ink(L.meta, d, fb);
    const t = at(g.title, mt);
    place(L.title, t);
    ink(L.title, t, fb);
  }, []);

  // Measure both ghost faces.
  const measure = useCallback(() => {
    const card = cardRef.current;
    const A = restRef.current;
    const B = cardFaceRef.current;
    if (!card || !A || !B) return;
    const cr = card.getBoundingClientRect();
    const box = (el) => {
      if (!el) return null;
      const q = el.getBoundingClientRect();
      return { x: q.left - cr.left, y: q.top - cr.top, w: q.width, h: q.height };
    };
    const pair = (sel) => [box(A.querySelector(sel)), box(B.querySelector(sel))];
    const cs = getComputedStyle(card);
    const outer = parseFloat(cs.borderTopLeftRadius) || 0;
    const inner = parseFloat(getComputedStyle(B.querySelector('.ui-story__media')).borderTopLeftRadius) || 0;
    geo.current = {
      // At rest the frame overhangs the card by 1px so no card colour shows at its rounded edge.
      frame: [{ x: -1, y: -1, w: cr.width + 2, h: cr.height + 2 }, box(B.querySelector('.ui-story__media'))],
      radius: [outer + 1, inner],
      mark: box(B.querySelector('.ui-morph__mark')), // open face only
      verdict: pair('.ui-verdict'),
      meta: pair('.ui-morph__meta'),
      title: pair('.ui-story__title'),
    };
    if (live.current.title) live.current.title.style.width = `${geo.current.title[1].w}px`;
    if (live.current.meta) live.current.meta.style.width = `${geo.current.meta[1].w}px`;
    draw();
  }, [draw]);

  const kick = useCallback(() => {
    const st = anim.current;
    if (st.raf) return;
    st.last = 0;
    const step = (now) => {
      const dt = st.last ? Math.min((now - st.last) / 1000, 1 / 30) : 1 / 60;
      st.last = now;
      const tg = targetM.current;
      if (st.reduced) { st.m = tg; st.v = 0; } else { [st.m, st.v] = springStep(st.m, st.v, tg, OMEGA, dt); }
      const settled = Math.abs(st.m - tg) < 5e-4 && Math.abs(st.v) < 5e-3;
      if (settled) { st.m = tg; st.v = 0; }
      draw();
      st.raf = settled ? 0 : requestAnimationFrame(step);
    };
    st.raf = requestAnimationFrame(step);
  }, [draw]);

  useEffect(() => {
    targetM.current = isOpen ? 1 : 0;
    if (cardRef.current) cardRef.current.dataset.open = isOpen ? 'true' : 'false';
    kick();
  }, [isOpen, kick]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = () => { anim.current.reduced = mq.matches; };
    onMq();
    mq.addEventListener('change', onMq);
    measure();
    card.dataset.ready = '';
    const ro = new ResizeObserver(() => measure());
    ro.observe(card);
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    const st = anim.current;
    return () => {
      alive = false;
      ro.disconnect();
      mq.removeEventListener('change', onMq);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [measure]);

  const L = live.current;
  const set = (k) => (el) => { L[k] = el; };

  return (
    <LinkTag
      href={href}
      ref={cardRef}
      className={`ui-morph ${className}`.trim()}
      data-open={isOpen ? 'true' : 'false'}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      onFocus={(e) => { let v = true; try { v = e.target.matches(':focus-visible'); } catch {} setFocused(v); }}
      onBlur={() => setFocused(false)}
    >
      {/* Ghost faces: laid out for real, never shown, measured for the morph. The card face is in
          flow and sets the card's height; the rest face lies over it. */}
      <div ref={cardFaceRef} className="ui-morph__ghost ui-story ui-story--card" aria-hidden="true">
        <div className="ui-story__media">
          {image && <img {...image} alt="" loading="lazy" draggable={false} />}
          {mediaExtra && <span className="ui-morph__mark">{mediaExtra}</span>}
        </div>
        <div className="ui-story__body">
          <p className="ui-story__meta">
            {verdict && <Verdict type={verdict.type} variant="tint" label={verdict.label} />}
            <span className="ui-morph__meta">{meta}</span>
          </p>
          <span className="ui-story__title">{title}</span>
        </div>
      </div>
      <div ref={restRef} className="ui-morph__ghost ui-morph__rest" aria-hidden="true">
        <div className="ui-morph__top">
          {verdict && <Verdict type={verdict.type} variant="tint" label={verdict.label} />}
        </div>
        <div className="ui-morph__bottom">
          <span className="ui-story__meta"><span className="ui-morph__meta">{meta}</span></span>
          <span className="ui-story__title">{title}</span>
        </div>
      </div>

      {/* Live layers */}
      <div className="ui-morph__frame" ref={set('frame')}>
        {image && <img {...image} alt={alt} loading="lazy" draggable={false} />}
        <div className="ui-morph__scrim" ref={set('scrim')} />
      </div>
      {mediaExtra && <span className="ui-morph__live ui-morph__mark" ref={set('mark')} aria-hidden="true">{mediaExtra}</span>}
      {verdict && (
        <span className="ui-morph__live" ref={set('verdict')}>
          <Verdict type={verdict.type} variant="tint" label={verdict.label} />
        </span>
      )}
      <span className="ui-morph__live ui-morph__ink ui-story__meta" ref={set('meta')}>
        <span className="ui-morph__ink-light">{meta}</span>
        <span className="ui-morph__ink-dark" aria-hidden="true">{meta}</span>
      </span>
      <Heading className="ui-morph__live ui-morph__ink ui-story__title" ref={set('title')}>
        <span className="ui-morph__ink-light">{title}</span>
        <span className="ui-morph__ink-dark" aria-hidden="true">{title}</span>
      </Heading>
    </LinkTag>
  );
}
