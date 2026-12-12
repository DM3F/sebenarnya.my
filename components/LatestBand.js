'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Plus, Trophy } from 'lucide-react';
import { Badge, Icon, IconButton } from '@/components/ui';
import { usePeek } from '@/components/usePeek';
import { aboutProcess, award, socialLinks, stories } from '@/data/content';
import { img, imgUrl } from '@/lib/img';

const platforms = Object.fromEntries(socialLinks.map((p) => [p.id, p]));
const INTERVAL = 6000; // ms on a photo slide while auto-playing (the bar's fill time)
const MEDIA_INTERVAL = 15000; // ms on a slide that plays a video or a post

// Utama › the band between the two article blocks (Figma 113-1180):
//   ink WSIS award card | slides (award photo, then each platform's latest post, playing) | the six
//   stages as an accordion.
// Slides are a scroll-snap track, so swipe and trackpad work natively; the bars under them jump
// to a slide. They advance on their own until someone hovers, focuses or picks a slide, and not
// at all under reduced motion or off screen. A post slide opens the same sneak-peek pop-up the
// social logos used to.
export default function LatestBand() {
  const { open, dialog } = usePeek();
  const trackRef = useRef(null);
  const rootRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false); // hover / focus inside
  const [stopped, setStopped] = useState(false); // someone picked a slide: stop for good
  const [userPaused, setUserPaused] = useState(false); // the pause button (WCAG 2.2.2)
  const [inView, setInView] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [openStep, setOpenStep] = useState(0); // process accordion: first stage open
  // With a mouse, resting on a stage opens it (after a beat, so sweeping past doesn't flick
  // through every stage); it stays open until another stage opens. Only a real pointer move counts:
  // when a stage opens the rows shift under a still cursor, and that must not open the next one.
  const hoverTimer = useRef(0);
  const lastPointer = useRef(null);
  const hoverStep = (e, i) => {
    if (e.pointerType !== 'mouse') return;
    const p = lastPointer.current;
    lastPointer.current = { x: e.screenX, y: e.screenY };
    if (p && p.x === e.screenX && p.y === e.screenY) return; // the page moved, not the mouse
    if (openStep === i) return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpenStep(i), 120);
  };
  const leaveStep = () => clearTimeout(hoverTimer.current);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const videoRefs = useRef([]);

  const slides = [
    { key: 'award', image: award.image, alt: award.alt, label: award.eyebrow },
    ...stories.map((s, i) => ({
      key: s.platform, image: s.image, alt: s.alt, label: s.title, story: i, platform: platforms[s.platform],
      video: s.video, embed: !s.still && !s.video ? s.embed : undefined,
    })),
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
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    return () => { cancelAnimationFrame(frame); track.removeEventListener('scroll', onScroll); seen.disconnect(); };
  }, []);

  // Auto-play is the active bar's fill animation (CSS): when it ends, the next slide comes in.
  // Hover, focus or off screen pause the fill where it is; picking a slide stops it for good.
  const next = (e) => { if (e.animationName === 'latest-band-fill') go((index + 1) % n); };

  // Only the slide in view plays: its video runs muted on a loop, its post embed is mounted
  // (and dropped again when the slide leaves, so nothing keeps playing off screen).
  const live = (i) => i === index && inView;
  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (live(i) && !reduce) v.play().catch(() => {});
      else v.pause();
    });
  }, [index, inView, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  const media = (s, i) => {
    if (s.video) {
      return <video ref={(el) => { videoRefs.current[i] = el; }} src={s.video} poster={imgUrl(s.image, 800)} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />;
    }
    if (s.embed && live(i)) {
      const src = s.platform.id === 'tiktok' ? `${s.embed}&autoplay=${reduce ? 0 : 1}&mute=1` : s.embed;
      return <iframe src={src} title={`${s.platform.label}: ${s.label}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />;
    }
    return <img {...img(s.image, '(max-width: 900px) 100vw, 50vw')} alt={s.story === undefined ? s.alt : ''} loading="lazy" />;
  };


  return (
    <div className="latest-band" ref={rootRef}>
      <article className="latest-band__award">
        <Badge variant="eyebrow" icon={Trophy} className="latest-band__award-eyebrow">{award.eyebrow}</Badge>
        <h3 className="latest-band__title">{award.title}</h3>
        <p className="latest-band__award-text">
          {award.text[0]} <strong>{award.strong}</strong> {award.text[1]}
        </p>
        <p className="latest-band__award-text">{award.more}</p>
      </article>

      <section
        className="latest-band__slider"
        data-play={stopped ? 'off' : held || userPaused || !inView ? 'paused' : 'on'}
        style={{ '--slide-ms': `${slides[index]?.video || slides[index]?.embed ? MEDIA_INTERVAL : INTERVAL}ms` }}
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
              {media(s, i)}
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
        {!reduce && !stopped && (
          <IconButton
            variant="media"
            size="icon-sm"
            className="latest-band__pause"
            icon={userPaused ? Play : Pause}
            label={userPaused ? 'Mainkan slaid' : 'Jeda slaid'}
            onClick={() => setUserPaused((v) => !v)}
          />
        )}
        <ol className="latest-band__bars" aria-label="Pilih slaid">
          {slides.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                aria-label={`Slaid ${i + 1}: ${s.story === undefined ? s.label : `${s.platform.label}, ${s.label}`}`}
                aria-current={i === index || undefined}
                data-past={i < index || undefined}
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
        {/* Accordion: one stage open at a time, the first open by default. The panel opens by
            animating its grid row 0fr → 1fr (no measuring), the text fades in. Icons as in Figma 189-4820:
            plus on the open stage, minus on the others: one Plus whose upright bar grows in as the
            icon turns a quarter, so the two states morph rather than swap. */}
        <ol className="latest-band__steps">
          {aboutProcess.steps.map((s, i) => {
            const isOpen = openStep === i;
            return (
              <li key={s.title} data-open={isOpen || undefined} onPointerMove={(e) => hoverStep(e, i)} onPointerLeave={leaveStep}>
                <h4 className="latest-band__step-head">
                  <button
                    type="button"
                    id={`band-step-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`band-step-panel-${i}`}
                    onClick={() => setOpenStep(isOpen ? -1 : i)}
                  >
                    <span className="latest-band__step-title">{s.title}</span>
                    <Icon icon={Plus} className="latest-band__step-icon" />
                  </button>
                </h4>
                <div className="latest-band__panel" id={`band-step-panel-${i}`} role="region" aria-labelledby={`band-step-${i}`} inert={!isOpen || undefined}>
                  <div className="latest-band__panel-inner">
                    <p>{s.text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </article>

      {dialog}
    </div>
  );
}
