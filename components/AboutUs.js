'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Badge, Button, Icon, IconButton, MasonryGrid } from '@sebenarnya/design-system';
import LogoKit from '@/components/LogoKit';
import CountUp from '@/components/CountUp';
import { scrollPage } from '@/components/SmoothScroll';
import { withBase } from '@/lib/basePath';
import { PROCESS_STEP_CSS, PROCESS_SVG } from '@/components/process-figure/figure';

// One camera group around the whole drawing: on phones it frames the active station and pans
// along the trace to the next one (app/global.css › .pf-cam). Desktop leaves it untransformed.
const PROCESS_ART = PROCESS_SVG.replace(/(<svg[^>]*>)/, '$1<g class="pf-cam">').replace(/<\/svg>\s*$/, '</g></svg>');
import { aboutHero as hero, aboutIntro as intro, aboutNews, aboutProcess as process, aboutRoles as roles, socialLinks } from '@/data/content';
import { img, imgUrl } from '@/lib/img';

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
  const handoff = useHandoff();
  return (
    <>
      <div className="about-stage">
        <Hero refs={handoff.refs} />
        <HandoffCard handoff={handoff} />
      </div>
      <Intro handoff={handoff} />
      <Roles />
      <Process />
      <NewsGallery />
      <LogoKit headingLevel={2} />
    </>
  );
}

// Hero: photo card, social links on top, the title alone at the bottom (two lines on desktop)
function Hero({ refs }) {
  const links = hero.social.map((id) => socialLinks.find((l) => l.id === id)).filter(Boolean);

  return (
    <section className="about-hero" aria-labelledby="about-hero-title">
      <div className="about-hero-card" ref={refs.hero}>
        <img className="about-hero-bg" {...img(hero.image, '100vw')} alt="" fetchPriority="high" />

        <div className="about-hero-follow" ref={refs.follow}>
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
              style={{ backgroundImage: `url(${imgUrl(hero.aifa.poster, 480)})` }} /* reduced motion hides the video and shows this */
            >
              <video src={hero.aifa.video} poster={imgUrl(hero.aifa.poster, 480)} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
            </a>
            <p>{hero.aifa.caption}</p>
          </article>
          <article className="aifa-card aifa-card--info">
            <p className="aifa-card__title">{hero.aifa.title}</p>
            <p>{hero.aifa.text}</p>
          </article>
        </div>

        <div className="about-hero-text" ref={refs.title}>
          <h1 id="about-hero-title">{hero.title}</h1>
        </div>
      </div>
    </section>
  );
}

// Hand-off from the hero to Intro (the reference: "image hand-off"). The hero stays pinned under the
// header while a full-screen photo card rises over it from below; the photo is uncovered from the
// bottom up and the hero's bottom edge (with its title) follows the card. Under the hero sits that
// full-screen photo card (.about-handoff, an empty block in the flow). The photo itself lives on one
// fixed layer with a rounded window cut into it: scrolling only moves the window's edges, from that
// card to the empty middle card of Intro (the landing spot, measured live, so it lands right at any
// width). The photo under the window scales on its own (cover, centred), so the building never
// squeezes. The copy around the landing spot rises in as the photo arrives and tucks away on the way
// back up. Reduced motion or no JS: no hand-off, the photo simply sits in its card.
const smooth = (p) => p * p * (3 - 2 * p);
const lerp = (a, b, t) => a + (b - a) * t;

function useHandoff() {
  const refs = { hero: useRef(null), follow: useRef(null), title: useRef(null), spacer: useRef(null), card: useRef(null), section: useRef(null), slot: useRef(null), layer: useRef(null), img: useRef(null), pill: useRef(null) };
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setOn(true);
  }, []);

  useEffect(() => {
    if (!on) return;
    const { hero, follow, title, spacer, card, section, slot, layer, img, pill } = Object.fromEntries(Object.entries(refs).map(([k, r]) => [k, r.current]));
    if (!spacer || !card || !section || !slot || !layer || !img) return;
    const root = document.documentElement;
    let frame = 0;
    let landed = null;
    const near = new Set();

    const paint = () => {
      frame = requestAnimationFrame(paint);
      const vw = layer.clientWidth;
      const vh = layer.clientHeight;
      const head = parseFloat(getComputedStyle(root).getPropertyValue('--header-height')) || 0;
      const s = spacer.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      const t = slot.getBoundingClientRect();
      // p = 0 when the photo card fills the screen under the header; 1 when the landing spot sits
      // in the middle of the screen. Both come from the live layout.
      const toSlot = t.top - s.top;                       // layout distance, spacer top → slot top
      const target = head + Math.max(0, (vh - head - t.height) / 2);
      const p = (head - s.top) / Math.max(1, head + toSlot - target);
      // The photo's full-screen rect, pinned under the header (where the shrink starts)
      const full = { x: c.left, y: head + (c.top - s.top), w: c.width, h: c.height };
      let r;
      let cover = null;
      if (p <= 0) {
        // Reveal: the card rises over the pinned hero. Its window is the card's live rect, but the
        // photo stays put at the full-screen rect, so it is uncovered from the bottom up.
        r = { x: c.left, y: c.top, w: c.width, h: Math.max(0, Math.min(c.bottom, vh) - c.top) };
        cover = full;
      }
      else if (p >= 1) r = { x: t.left, y: t.top, w: t.width, h: t.height };
      else {
        const e = smooth(p);
        const fy = head + (c.top - s.top);              // the card's rect at p = 0 (pinned under the header)
        // Aim at where the spot will be on landing (its column, at `target`), not where it is now:
        // on phones it is still far below, and chasing it would drag the photo off the screen
        r = { x: lerp(c.left, t.left, e), y: lerp(fy, target, e), w: lerp(c.width, t.width, e), h: lerp(c.height, t.height, e) };
      }
      const radius = getComputedStyle(slot).borderTopLeftRadius;
      layer.style.clipPath = `inset(${r.y}px ${vw - r.x - r.w}px ${vh - r.y - r.h}px ${r.x}px round ${radius})`;
      layer.style.visibility = r.y > vh || r.y + r.h < 0 ? 'hidden' : 'visible';
      // Photo: cover the window, centred on it
      const nw = img.naturalWidth || 1;
      const nh = img.naturalHeight || 1;
      const f = cover || r;
      const k = Math.max(f.w / nw, f.h / nh);
      img.style.width = `${nw}px`;
      img.style.height = `${nh}px`;
      img.style.transform = `translate(${f.x + f.w / 2 - (nw * k) / 2}px, ${f.y + f.h / 2 - (nh * k) / 2}px) scale(${k})`;
      if (pill) pill.style.transform = `translate(${f.x + f.w / 2 - pill.offsetWidth / 2}px, ${f.y + f.h / 2 - pill.offsetHeight / 2}px)`;
      // Hero (sticky under the header): its bottom edge follows the rising card, one gutter above it.
      // The title rides that edge up until it meets the social links, then is cut off with the rest.
      if (hero) {
        const hr = hero.getBoundingClientRect();
        const gap = parseFloat(getComputedStyle(hero.parentElement).paddingBottom) || 0; // the hero's own bottom gutter
        const cut = Math.max(0, Math.min(hr.height, hr.bottom - (c.top - gap)));
        hero.style.clipPath = cut > 0 ? `inset(0 0 ${cut}px 0 round ${radius})` : '';
        hero.style.visibility = cut >= hr.height ? 'hidden' : '';
        if (title && follow) {
          const room = Math.max(0, title.offsetTop - (follow.offsetTop + follow.offsetHeight) - follow.offsetHeight / 2);
          title.style.transform = cut > 0 ? `translateY(${-Math.min(cut, room)}px)` : '';
        }
      }
      // Copy waits until the photo has nearly landed
      const now = p > 0.85;
      if (now !== landed) {
        landed = now;
        section.toggleAttribute('data-landed', now);
      }
    };

    // Only run while the hand-off is anywhere near the screen
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? near.add(e.target) : near.delete(e.target)));
      if (near.size && !frame) frame = requestAnimationFrame(paint);
      if (!near.size && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        layer.style.visibility = 'hidden';
      }
    });
    seen.observe(spacer);
    seen.observe(section);
    if (hero) seen.observe(hero);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps

  return { refs, on };
}

// About: label + lead, three cards (Visi, partners photo, Misi), facts in numbers
// The full-screen photo card under the hero (an empty spacer in the flow) and the fixed layer that
// draws the photo through its moving window
function HandoffCard({ handoff: { refs, on } }) {
  const photo = withBase(intro.pillImage);
  return (
    <>
      <div className="about-handoff" ref={refs.spacer} data-on={on || undefined} aria-hidden="true">
        <div className="about-handoff__card" ref={refs.card} />
      </div>
      {on && (
        <div className="about-handoff__layer" ref={refs.layer} aria-hidden="true">
          <img ref={refs.img} {...img(photo, '(max-width: 900px) 100vw, 50vw')} alt="" />
          <span ref={refs.pill} className="about-intro__pill">{intro.pill}</span>
        </div>
      )}
    </>
  );
}

function Intro({ handoff: { refs, on } }) {
  const photo = withBase(intro.pillImage);

  return (
    <section className="about-intro" ref={refs.section} data-handoff={on || undefined} aria-labelledby="about-intro-title">
      <div className="about-intro__head">
        <h2 className="ui-sr-only" id="about-intro-title">{intro.label}</h2>
        <p className="about-intro__lead">
          <strong>{intro.lead.strong}</strong> {intro.lead.text} <span>{intro.lead.muted}</span>
        </p>
      </div>

      <div className="about-intro__cards">
        <div className="about-intro__card about-intro__card--vision">
          <h3 className="about-intro__card-tag">{intro.vision.tag}</h3>
          <p className="about-intro__card-text">{intro.vision.text}</p>
        </div>

        <div className="about-intro__card about-intro__card--pill" ref={refs.slot} style={{ backgroundImage: `url(${imgUrl(photo, 1200)})` }}>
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
// that object and its motion plays once. A stage scrolls straight to it; on phones a line on the card's bottom edge shows how far through.
// Everything reads without JS: the first stage is active and all texts are in the DOM.
function Process() {
  const trackRef = useRef(null);
  const barRef = useRef(null);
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
      barRef.current?.style.setProperty('scale', `${p} 1`);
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
    scrollPage(top + (travel * (i - 0.5)) / n); // Lenis eases it, or jumps under reduced motion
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
            <h2 className="about-title" id="about-process-title">{process.title}</h2>
            <p className="about-process__lead">{process.lead}</p>
          </div>

          <div className="process-panel">
          <figure className="process-figure">
            <style dangerouslySetInnerHTML={{ __html: PROCESS_STEP_CSS }} />
            <div className="process-figure__art pf" data-step={step} dangerouslySetInnerHTML={{ __html: PROCESS_ART }} />
            {/* Phones: how far through the six stages, on the card's bottom edge (global.css) */}
            <div className="process-figure__progress" aria-hidden="true"><div ref={barRef} className="process-figure__bar" /></div>
          </figure>

          <div className="process-side">
            <ol className="process-steps">
              {process.steps.map((s, i) => (
                <li key={s.title} className="process-step" aria-current={step === i + 1 ? 'step' : undefined}>
                  <button type="button" className="process-step__button" onClick={() => go(i + 1)}>
                    <span className="process-step__title"><span className="sr-only">Peringkat {i + 1} daripada {n}: </span>{s.title}</span>
                  </button>
                  <div className="process-step__text">
                    <p>{s.text}</p>
                  </div>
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
                <img {...img(c.image, '(max-width: 900px) 100vw, 400px')} alt={c.alt} loading="lazy" draggable="false" />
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

// Berita dan Galeri: news and gallery photos in a masonry grid (MasonryGrid, design-system). Each
// photo keeps its own shape and shows no text at rest: on a mouse the tag and title fade in on hover
// (and on keyboard focus); on touch a tap opens the pop-up, which shows the photo with its tag and
// title. Esc, the close button or the backdrop closes it, focus returns to the tile.
// The grid starts at 12 photos (8 on phones, ≤600px); "Tunjuk lagi" adds one more batch and moves
// focus to the first new photo. The button goes once every photo shows.
const NEWS_PAGE = 12;
const NEWS_PAGE_SM = 8;
function NewsMasonry({ items }) {
  const dialogRef = useRef(null);
  const gridRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(NEWS_PAGE);
  const [count, setCount] = useState(NEWS_PAGE);
  const [focusAt, setFocusAt] = useState(null);

  useEffect(() => {
    if (window.matchMedia('(max-width: 600px)').matches) {
      setPage(NEWS_PAGE_SM);
      setCount(NEWS_PAGE_SM);
    }
  }, []);
  useEffect(() => {
    if (focusAt === null) return;
    gridRef.current?.querySelectorAll('.news-tile')[focusAt]?.focus({ preventScroll: true });
    setFocusAt(null);
  }, [focusAt]);

  const more = () => {
    setFocusAt(count);
    setCount((c) => c + page);
  };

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
    <>
      <div className="news-grid-wrap" ref={gridRef}>
        <MasonryGrid
          className="news-grid"
          label="Berita dan galeri"
          reveal
          items={items.slice(0, count)}
          getKey={(n) => n.image}
          renderItem={(n) => (
            <button type="button" className="news-tile" aria-haspopup="dialog" onClick={() => open(n)}>
              <img {...img(n.image, '(max-width: 900px) 50vw, (max-width: 1280px) 33vw, 25vw')} alt={n.alt} loading="lazy" draggable="false" />
              <span className="news-tile__body">
                <Badge className="news-tile__tag" size={n.title ? undefined : 'sm'}>{n.tag}</Badge>
                {n.title && <span className="news-tile__title">{n.title}</span>}
              </span>
            </button>
          )}
        />
        {count < items.length && (
          <Button variant="outline" className="news-more" onClick={more}>
            Tunjuk lagi
          </Button>
        )}
      </div>

      <dialog
        tabIndex={-1}
        className="ui-modal gallery-dialog"
        ref={dialogRef}
        aria-label={selected?.title ?? selected?.alt}
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && dialogRef.current.close()}
      >
        {selected && (
          <figure className="gallery-dialog__figure">
            <img {...img(selected.image, '100vw')} alt={selected.alt} />
            <figcaption className="gallery-dialog__caption">
              <Badge>{selected.tag}</Badge>
              <span className="gallery-dialog__title">{selected.title ?? selected.alt}</span>
            </figcaption>
          </figure>
        )}
        <IconButton variant="media" icon={X} label="Tutup foto" className="gallery-dialog__close" onClick={() => dialogRef.current.close()} />
      </dialog>
    </>
  );
}

// Berita dan Galeri: one masonry grid of news and gallery photos
function NewsGallery() {
  return (
    <section className="about-news" id="berita-galeri" aria-labelledby="about-news-title">
      <div className="about-news__head">
        <h2 className="about-title" id="about-news-title">
          {aboutNews.title}
        </h2>
        <p className="about-news-intro">{aboutNews.intro}</p>
      </div>

      <NewsMasonry items={aboutNews.items} />
    </section>
  );
}
