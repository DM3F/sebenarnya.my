'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Badge, Button, Icon, IconButton } from '@/components/ui';
import LogoKit from '@/components/LogoKit';
import CountUp from '@/components/CountUp';
import { withBase } from '@/lib/basePath';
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


// Tentang Kami: Hero, About, Empat fungsi,
// Berita dan Galeri, Logo
export default function AboutUs() {
  return (
    <>
      <Hero />
      <Intro />
      <Process />
      <Roles />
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
        <img className="about-hero-bg" src={hero.image} alt="" />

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

// Bagaimana kami menyemak fakta: a framed head (badge, title, lead), then a vertical timeline.
// Wide screens: the rail runs down the middle and stages alternate sides (text | photo, then
// photo | text). Narrow: one column with the rail on the leading edge. An ordered list, so the
// order is announced; the rail is decoration.
// Scroll progress: the rail fills in ink from the top down to a pointer that sits level with the
// middle of the viewport, and each stage's dot turns ink once the pointer passes it.
function Process() {
  const wrapRef = useScrollProgress();

  return (
    <section className="about-process" aria-labelledby="about-process-title">
      <div className="about-process__frame">
        <div className="about-process__head">
          <Badge variant="eyebrow">{process.badge}</Badge>
          <h2 className="about-title" id="about-process-title">{process.title}</h2>
          <p className="about-process__lead">{process.lead}</p>
        </div>

        <div className="process-wrap" ref={wrapRef}>
          <span className="process__track" aria-hidden="true" />
          <span className="process__fill" aria-hidden="true" />
          <span className="process__pointer" aria-hidden="true" />
        <ol className="process">
          {process.steps.map((step, i) => (
            <li className="process__step" key={step.title}>
              <div className="process__info">
                <p className="process__num" aria-hidden="true">({String(i + 1).padStart(2, '0')})</p>
                <h3 className="process__title">{step.title}</h3>
                <p className="process__text">{step.text}</p>
              </div>
              <span className="process__rail" aria-hidden="true" />
              <img className="process__img" src={step.image} alt={step.alt} loading="lazy" />
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}

// Progress of the viewport's middle through the timeline (0 → 1), written as --p on the wrapper
// (fill scale, pointer offset); each stage gets data-reached once its dot is above that line.
// One rAF per scroll frame, transform only. Without JS the rail is simply unfilled.
function useScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    const wrap = ref.current;
    if (!wrap) return;
    const steps = [...wrap.querySelectorAll('.process__step')];
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = wrap.getBoundingClientRect();
      const line = window.innerHeight / 2;
      const p = Math.min(1, Math.max(0, (line - box.top) / box.height));
      wrap.style.setProperty('--p', p.toFixed(4));
      wrap.style.setProperty('--p-px', `${(p * box.height).toFixed(1)}px`);
      steps.forEach((s) => {
        const dot = s.querySelector('.process__rail');
        const r = dot.getBoundingClientRect();
        const marker = window.matchMedia('(max-width: 900px)').matches ? r.top + 42 : r.top + r.height / 2;
        s.toggleAttribute('data-reached', marker <= line);
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return ref;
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
      <div className="roles-head">
        <Badge variant="eyebrow" className="roles-head__eyebrow">{roles.badge}</Badge>
        <div className="roles-head__main">
          <h2 className="about-title" id="about-roles-title">{roles.title}</h2>
          <Button href={withBase(roles.cta.href)}>{roles.cta.label}</Button>
        </div>
      </div>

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
                          <Badge className="marquee-card__tag">{n.tag}</Badge>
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
