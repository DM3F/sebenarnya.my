'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Badge, Icon, IconButton } from '@/components/ui';
import LogoKit from '@/components/LogoKit';
import CountUp from '@/components/CountUp';
import { withBase } from '@/lib/basePath';
import { PROCESS_STEP_CSS, PROCESS_SVG } from '@/components/process-figure/figure';

// One camera group around the whole drawing: on phones it frames the active station and pans
// along the trace to the next one (app/global.css › .pf-cam). Desktop leaves it untransformed.
const PROCESS_ART = PROCESS_SVG.replace(/(<svg[^>]*>)/, '$1<g class="pf-cam">').replace(/<\/svg>\s*$/, '</g></svg>');
import { aboutHero as hero, aboutIntro as intro, aboutNews, aboutProcess as process, aboutRoles as roles, socialLinks } from '@/data/content';

// "275 juta+" → <CountUp 275/> juta+ ; "1,016" keeps its thousands separator
function StatValue({ text }) {
  const m = /^([\d,]+)(.*)$/.exec(text);
  if (!m) return text;
  return (
    <>
      <CountUp value={Number(m[1].replace(/,/g, ''))} sep={m[1].includes(',')} />
      {m[2]}
    </>
  );
}


// Tentang Kami: Hero, Visi dan Misi, Peranan, Bagaimana kami menyemak fakta,
// Berita dan Galeri, Logo
export default function AboutUs() {
  return (
    <>
      <Hero />
      <Intro />
      <Roles />
      <Process />
      <NewsGallery />
      <LogoKit headingLevel={2} />
    </>
  );
}

// Hero: photo card, social links on top, the title alone at the bottom (two lines on desktop)
function Hero() {
  const links = hero.social.map((id) => socialLinks.find((l) => l.id === id)).filter(Boolean);

  return (
    <section className="about-hero" aria-labelledby="about-hero-title">
      <div className="about-hero-card">
        <img className="about-hero-bg" src={hero.image} alt="" fetchPriority="high" />

        <div className="about-hero-follow">
          <p>{hero.follow}</p>
          <ul>
            {links.map((l) => (
              <li key={l.id}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${l.label} (tab baharu)`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={l.icon} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="about-hero-aifa">
          <article className="aifa-card aifa-card--media">
            {/* Muted, looping reel (autoplay needs muted + playsInline); the poster shows until it plays
                or if the video can't load. The whole frame opens the reel on Instagram. */}
            <a
              className="aifa-card__media"
              href={hero.aifa.reel}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tonton video AIFA di Instagram (tab baharu)"
              style={{ backgroundImage: `url(${hero.aifa.poster})` }} /* reduced motion hides the video and shows this */
            >
              <video src={hero.aifa.video} poster={hero.aifa.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
            </a>
            <p>{hero.aifa.caption}</p>
          </article>
          <article className="aifa-card aifa-card--info">
            <p className="aifa-card__title">{hero.aifa.title}</p>
            <p>{hero.aifa.text}</p>
          </article>
        </div>

        <div className="about-hero-text">
          <h1 id="about-hero-title">{hero.title}</h1>
        </div>
      </div>
    </section>
  );
}

// About: label + lead, three cards (Visi, partners photo, Misi), facts in numbers
function Intro() {
  return (
    <section className="about-intro" aria-labelledby="about-intro-title">
      <div className="about-intro__head">
        <h2 className="about-intro__label" id="about-intro-title">
          <Badge variant="eyebrow">{intro.label}</Badge>
        </h2>
        <p className="about-intro__lead">
          <strong>{intro.lead.strong}</strong> {intro.lead.text} <span>{intro.lead.muted}</span>
        </p>
      </div>

      <div className="about-intro__cards">
        <div className="about-intro__card about-intro__card--vision">
          <h3 className="about-intro__card-tag">{intro.vision.tag}</h3>
          <p className="about-intro__card-text">{intro.vision.text}</p>
        </div>

        <div className="about-intro__card about-intro__card--pill" style={{ backgroundImage: `url(${withBase(intro.pillImage)})` }}>
          <span className="about-intro__pill">{intro.pill}</span>
        </div>

        <div className="about-intro__card about-intro__card--mission">
          <h3 className="about-intro__card-tag">{intro.mission.tag}</h3>
          <p className="about-intro__card-text">{intro.mission.text}</p>
        </div>
      </div>

      <div className="about-intro__facts">
        <h3 className="about-intro__facts-title">{intro.factsTitle}</h3>
        <dl className="about-intro__facts-row">
          {intro.facts.map((f) => (
            <div key={f.label}>
              <dt><StatValue text={f.value} /></dt>
              <dd>{f.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// Bagaimana kami menyemak fakta: the head, then a pinned panel. On the left an isometric scene
// (tools/process-figure/build.mjs): six objects on one circuit trace, one per stage.
// On the right the six stages; the active one is in ink with a red bar and its text open. The
// scroll track is six steps long: scrolling through it moves the active stage, the trace draws to
// that object and its motion plays once. A stage (or a dot on phones) scrolls straight to it.
// Everything reads without JS: the first stage is active and all texts are in the DOM.
function Process() {
  const trackRef = useRef(null);
  const [step, setStep] = useState(1);
  const n = process.steps.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = track.getBoundingClientRect();
      const travel = Math.max(1, box.height - window.innerHeight);
      const p = Math.min(0.9999, Math.max(0, -box.top / travel));
      setStep(Math.floor(p * n) + 1);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    // loops run only while the panel is on screen
    const seen = new IntersectionObserver(([e]) => track.toggleAttribute('data-inview', e.isIntersecting));
    seen.observe(track);
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [n]);

  const go = (i) => {
    const track = trackRef.current;
    const top = window.scrollY + track.getBoundingClientRect().top;
    const travel = track.offsetHeight - window.innerHeight;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: top + (travel * (i - 0.5)) / n, behavior: reduce ? 'auto' : 'smooth' });
  };

  // Utama links each stage here as #proses-N: open on that stage once the page has laid out
  useEffect(() => {
    const m = window.location.hash.match(/^#proses-(\d)$/);
    const i = m && Number(m[1]);
    if (i >= 1 && i <= n) requestAnimationFrame(() => go(i));
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps


  return (
    <section className="about-process" id="proses" aria-labelledby="about-process-title">
      <div className="process-scroll" ref={trackRef} style={{ '--steps': n }}>
        {/* Desktop pins the head with the panel so the title stays in view; phones pin the panel only */}
        <div className="process-pin">
          <div className="about-process__head">
            <Badge variant="eyebrow">{process.badge}</Badge>
            <h2 className="about-title" id="about-process-title">{process.title}</h2>
            <p className="about-process__lead">{process.lead}</p>
          </div>

          <div className="process-panel">
          <figure className="process-figure">
            <style dangerouslySetInnerHTML={{ __html: PROCESS_STEP_CSS }} />
            <div className="process-figure__art pf" data-step={step} dangerouslySetInnerHTML={{ __html: PROCESS_ART }} />
          </figure>

          <div className="process-side">
            <ol className="process-steps">
              {process.steps.map((s, i) => (
                <li key={s.title} className="process-step" aria-current={step === i + 1 ? 'step' : undefined}>
                  <button type="button" className="process-step__button" onClick={() => go(i + 1)}>
                    <span className="process-step__title">{s.title}</span>
                  </button>
                  <div className="process-step__text">
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ol className="process-dots" aria-label="Peringkat semakan">
              {process.steps.map((s, i) => (
                <li key={s.title}>
                  <button type="button" aria-label={`Peringkat ${i + 1}: ${s.title}`} aria-current={step === i + 1 ? 'step' : undefined} onClick={() => go(i + 1)} />
                </li>
              ))}
            </ol>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Peranan Sebenarnya.my (Figma 51-14357): an accordion list, one role open at a time.
// The open row shows its photo, title and text; closed rows show /0n and the title. With a mouse,
// pointing at a row opens it (and it stays open when the pointer leaves); click, Enter or Space
// open it too, so touch and keyboard get the same result. Each title is a real button with
// aria-expanded, and closed text is hidden from readers. The motion is CSS: the photo slot widens
// while the row grows, the number fades back in after the photo has gone, the round button flips.
function Roles() {
  const [open, setOpen] = useState(0);
  const finePointer = (e) => e.pointerType === 'mouse';

  return (
    <section className="about-roles" aria-labelledby="about-roles-title">
      <Badge variant="eyebrow" className="roles-eyebrow">{roles.badge}</Badge>
      <h2 className="about-title roles-title" id="about-roles-title">{roles.title}</h2>

      <ol className="roles-list">
        {roles.cards.map((c, i) => {
          const isOpen = open === i;
          return (
            <li
              key={c.title}
              className="role"
              data-open={isOpen || undefined}
              onPointerEnter={(e) => finePointer(e) && setOpen(i)}
            >
              <span className="role__num" aria-hidden="true">/{String(i + 1).padStart(2, '0')}</span>
              <span className="role__media" aria-hidden={!isOpen || undefined}>
                <img src={c.image} alt={c.alt} loading="lazy" draggable="false" />
              </span>
              <h3 className="role__title">
                <button
                  type="button"
                  className="role__trigger"
                  aria-expanded={isOpen}
                  aria-controls={`role-text-${i}`}
                  onClick={() => setOpen(i)}
                >
                  {c.title}
                </button>
              </h3>
              <div className="role__body" id={`role-text-${i}`} aria-hidden={!isOpen || undefined}>
                <div>
                  <p>{c.text}</p>
                </div>
              </div>
              <span className="role__icon" aria-hidden="true">
                <Icon icon={Plus} size="md" />
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// Berita dan Galeri: two rows of news and gallery photos drifting in opposite directions (top row
// left, bottom row right). Each row renders its cards twice so the loop is seamless; the copy is
// hidden from assistive tech and skipped by Tab. Hover pauses it. With reduced motion the rows stop
// and scroll by hand instead. Every card is a button that opens its photo in the shared modal
// (image only; Esc, the close button or the backdrop closes it, focus returns to the card).
function NewsMarquee({ rows }) {
  const dialogRef = useRef(null);
  const [selected, setSelected] = useState(null);

  const open = (item) => {
    setSelected(item);
    dialogRef.current?.showModal();
    dialogRef.current?.focus(); // no focus ring on the close button at open
    document.documentElement.style.overflow = 'hidden';
  };
  const onClose = () => {
    document.documentElement.style.overflow = '';
  };

  return (
    <div className="marquee">
      <div className="marquee__rows">
        {rows.map((row, r) => (
          <div className="marquee__row" data-dir={r % 2 === 0 ? 'left' : 'right'} key={r}>
            <div className="marquee__track">
              {[0, 1].map((copy) => (
                <ul className="marquee__set" key={copy} aria-hidden={copy === 1 ? 'true' : undefined} aria-label={copy === 0 ? `Berita, baris ${r + 1}` : undefined}>
                  {row.map((n) => (
                    <li className={`marquee-card marquee-card--${n.title ? 'wide' : 'narrow'}`} key={n.image}>
                      <button
                        type="button"
                        className="marquee-card__button"
                        aria-haspopup="dialog"
                        tabIndex={copy === 1 ? -1 : undefined}
                        onClick={() => open(n)}
                      >
                        <img src={n.image} alt={copy === 0 ? n.alt : ''} loading="lazy" draggable="false" />
                        <span className="marquee-card__body">
                          <Badge className="marquee-card__tag" size={n.title ? undefined : 'sm'}>{n.tag}</Badge>
                          {n.title && <span className="marquee-card__title">{n.title}</span>}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>

      <dialog
        tabIndex={-1}
        className="ui-modal gallery-dialog"
        ref={dialogRef}
        aria-label={selected?.title ?? selected?.alt}
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && dialogRef.current.close()}
      >
        {selected && <img src={selected.image} alt={selected.alt} />}
        <IconButton variant="media" icon={X} label="Tutup foto" className="gallery-dialog__close" onClick={() => dialogRef.current.close()} />
      </dialog>
    </div>
  );
}

// Berita dan Galeri: one marquee of news and gallery photos
function NewsGallery() {
  const { marquee } = aboutNews;

  return (
    <section className="about-news" id="berita-galeri" aria-labelledby="about-news-title">
      <div className="about-news__head">
        <h2 className="about-title" id="about-news-title">
          {aboutNews.title}
        </h2>
        <p className="about-news-intro">{aboutNews.intro}</p>
      </div>

      <NewsMarquee rows={marquee} />
    </section>
  );
}
