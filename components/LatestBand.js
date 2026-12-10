'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import { Badge, Icon } from '@/components/ui';
import { usePeek } from '@/components/usePeek';
import { aboutProcess, award, socialLinks, stories } from '@/data/content';

const platforms = Object.fromEntries(socialLinks.map((p) => [p.id, p]));
const INTERVAL = 6000; // ms per slide while auto-playing (the bar's fill time)

// Utama › the band between the two article blocks (Figma 113-1180):
//   ink WSIS award card | slides (award photo, then each platform's latest post) | the six stages.
// Slides are a scroll-snap track, so swipe and trackpad work natively; the bars under them jump
// to a slide. They advance on their own until someone hovers, focuses or picks a slide, and not
// at all under reduced motion or off screen. A post slide opens the same sneak-peek pop-up the
// social logos used to; each stage links to that stage on Tentang Kami.
export default function LatestBand() {
  const { open, dialog } = usePeek();
  const trackRef = useRef(null);
  const rootRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false); // hover / focus inside
  const [stopped, setStopped] = useState(false); // someone picked a slide: stop for good
  const [inView, setInView] = useState(false);

  const slides = [
    { key: 'award', image: award.image, alt: award.alt, label: award.eyebrow },
    ...stories.map((s, i) => ({ key: s.platform, image: s.image, alt: s.alt, label: s.title, story: i, platform: platforms[s.platform] })),
  ];
  const n = slides.length;

  const go = (i, smooth = true) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  };

  // Active slide follows the scroll position (swipe, bars and auto-play alike)
  useEffect(() => {
    const track = trackRef.current;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setIndex(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
      });
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    const seen = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    seen.observe(rootRef.current);
    return () => { cancelAnimationFrame(frame); track.removeEventListener('scroll', onScroll); seen.disconnect(); };
  }, []);

  // Auto-play is the active bar's fill animation (CSS): when it ends, the next slide comes in.
  // Hover, focus or off screen pause the fill where it is; picking a slide stops it for good.
  const next = (e) => { if (e.animationName === 'latest-band-fill') go((index + 1) % n); };

  const pad = (i) => String(i).padStart(2, '0');

  return (
    <div className="latest-band" ref={rootRef}>
      <article className="latest-band__award">
        <Badge variant="eyebrow" icon={Trophy} className="latest-band__award-eyebrow">{award.eyebrow}</Badge>
        <h3 className="latest-band__title">{award.title}</h3>
        <p className="latest-band__award-text">
          {award.text[0]} <strong>{award.strong}</strong> {award.text[1]}
        </p>
      </article>

      <section
        className="latest-band__slider"
        data-play={stopped ? 'off' : held || !inView ? 'paused' : 'on'}
        style={{ '--slide-ms': `${INTERVAL}ms` }}
        aria-roledescription="karusel"
        aria-label="Pengiktirafan dan media sosial"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
      >
        <ul className="latest-band__track" ref={trackRef} onPointerDown={() => setStopped(true)}>
          {slides.map((s, i) => (
            <li
              key={s.key}
              className="latest-band__slide"
              aria-roledescription="slaid"
              aria-label={`${i + 1} daripada ${n}`}
              inert={i !== index || undefined}
            >
              <img src={s.image} alt={s.story === undefined ? s.alt : ''} loading="lazy" />
              {s.story === undefined ? (
                <p className="latest-band__caption">
                  <Icon icon={Trophy} />
                  <span>{s.label}</span>
                </p>
              ) : (
                <button
                  type="button"
                  className="latest-band__caption latest-band__peek"
                  aria-haspopup="dialog"
                  onClick={(e) => { setStopped(true); open(s.story, e); }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={s.platform.icon} /></svg>
                  <span><span className="sr-only">Pratonton {s.platform.label}: </span>{s.label}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
        <ol className="latest-band__bars" aria-label="Pilih slaid">
          {slides.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                aria-label={`Slaid ${i + 1}: ${s.story === undefined ? s.label : `${s.platform.label}, ${s.label}`}`}
                aria-current={i === index || undefined}
                onClick={() => { setStopped(true); go(i); }}
                onAnimationEnd={i === index ? next : undefined}
              />
            </li>
          ))}
        </ol>
      </section>

      <article className="latest-band__process">
        <Badge variant="eyebrow">{aboutProcess.badge}</Badge>
        <h3 className="latest-band__title">{aboutProcess.title}</h3>
        <ol className="latest-band__steps">
          {aboutProcess.steps.map((s, i) => (
            <li key={s.title}>
              <Link href={`/about-us#proses-${i + 1}`}>
                <span className="latest-band__num" aria-hidden="true">/{pad(i + 1)}</span>
                {s.title}
              </Link>
            </li>
          ))}
        </ol>
      </article>

      {dialog}
    </div>
  );
}
