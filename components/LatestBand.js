'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Trophy } from 'lucide-react';
import { Accordion, Icon, IconButton, SlideProgress } from '@sebenarnya/design-system';
import { usePeek } from '@/components/usePeek';
import { aboutProcess, award, socialLinks, stories } from '@/data/content';
import { img, imgUrl } from '@/lib/img';

const platforms = Object.fromEntries(socialLinks.map((p) => [p.id, p]));
const INTERVAL = 6000; // ms on a photo slide while auto-playing (the bar's fill time)
const MEDIA_INTERVAL = 15000; // ms on a slide that plays a video or a post

// Utama › Pengiktirafan (Figma Portal "Utama", 58-2685):
//   framed WSIS award card | slides (award photo, then each platform's latest post, playing) | the six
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
  const next = (e) => { if (e.animationName === 'ui-slide-fill') go((index + 1) % n); };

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
        <p className="latest-band__label">{award.eyebrow}</p>
        <h2 className="latest-band__title">{award.title}</h2>
        <p className="latest-band__award-text">
          {award.text[0]} <strong>{award.strong}</strong> {award.text[1]}
        </p>
        <p className="latest-band__award-text">{award.more}</p>
      </article>

      <section
        className="latest-band__slider"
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
        <SlideProgress
          variant="edge"
          className="latest-band__bars"
          count={n}
          index={index}
          onSelect={(i) => { setStopped(true); go(i); }}
          labels={slides.map((s, i) => `Slaid ${i + 1}: ${s.story === undefined ? s.label : `${s.platform.label}, ${s.label}`}`)}
          duration={slides[index]?.video || slides[index]?.embed ? MEDIA_INTERVAL : INTERVAL}
          playing={!stopped}
          paused={held || userPaused || !inView}
          onEnd={next}
        />
      </section>

      <article className="latest-band__process">
        <h2 className="latest-band__title">{aboutProcess.title}</h2>
        {/* One stage open at a time, the first open by default; with a mouse, resting on a stage opens it */}
        <Accordion
          className="latest-band__steps"
          headingLevel={3}
          openOnHover
          items={aboutProcess.steps.map((s) => ({ title: s.title, content: s.text }))}
        />
      </article>

      {dialog}
    </div>
  );
}
