'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, Chip, IconButton } from '@sebenarnya/design-system';
import ArticleCard from '@/components/ArticleCard';
import { articles } from '@/data/content';

const PER_RAIL = 9;

// Utama › the news rails (Figma Portal "Utama", 58-2517): a pill nav, then one rail per kind of
// check: the latest of all, then Palsu, Penjelasan, Waspada and Makluman. Each rail is a row of
// 400px cards that runs past the right edge; the arrows under it scroll it by one card.
const SECTIONS = [
  { id: 'semakan-terkini', title: 'Semakan tular terkini', href: '/article/' },
  { id: 'berita-palsu', title: 'Berita palsu', status: 'palsu' },
  { id: 'berita-penjelasan', title: 'Berita penjelasan', status: 'penjelasan' },
  { id: 'berita-waspada', title: 'Berita waspada', status: 'waspada' },
  { id: 'berita-makluman', title: 'Berita makluman', status: 'makluman' },
];

const newest = [...articles].sort((a, b) => b.date.localeCompare(a.date));

export default function HomeSections() {
  const [active, setActive] = useState(SECTIONS[0].id);

  // The pill of the section in view is the selected one: the last section whose top has passed
  // 35% of the screen, or the first one while the rails are still below
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight * 0.35; // a little above the middle: on phones the rails are shorter than the screen
      let current = SECTIONS[0].id;
      SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el && el.getBoundingClientRect().top <= mid) current = s.id; });
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); };
  }, []);

  return (
    <div className="home-rails">
      <SectionNav active={active} />
      {SECTIONS.map((s) => (
        <Rail
          key={s.id}
          section={s}
          items={(s.status ? newest.filter((a) => a.status === s.status) : newest).slice(0, PER_RAIL)}
        />
      ))}
    </div>
  );
}

// The pill nav: chips in a segmented tray. When the pills overflow (phones), a fade and an arrow
// on the trailing edge show there is more to scroll to.
function SectionNav({ active }) {
  const listRef = useRef(null);
  const [more, setMore] = useState(false);

  const navRef = useRef(null);
  const [stuck, setStuck] = useState(false);

  // Floating once its top meets the header (sticky has no CSS hook for that)
  useEffect(() => {
    const nav = navRef.current;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = parseFloat(getComputedStyle(nav).top) || 0;
      const r = nav.getBoundingClientRect();
      setStuck(r.top <= top + 1 && r.bottom > top + 1 && window.scrollY > 0);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); };
  }, []);

  // Keep the current pill in view inside the tray (phones), without moving the page
  useEffect(() => {
    const list = listRef.current;
    const pill = list?.querySelector('[aria-current]');
    if (!pill || list.scrollWidth <= list.clientWidth) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollTo({ left: pill.offsetLeft - (list.clientWidth - pill.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }, [active]);

  useEffect(() => {
    const list = listRef.current;
    const check = () => setMore(list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
    check();
    list.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { list.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, []);

  return (
    <nav className="home-nav" ref={navRef} data-stuck={stuck || undefined} aria-label="Kategori berita">
      <div className="home-nav__tray">
        <ul className="home-nav__list" ref={listRef}>
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <Chip
                href={`#${s.id}`}
                aria-current={active === s.id ? 'true' : undefined}
              >
                {s.title}
              </Chip>
            </li>
          ))}
        </ul>
        {more && (
          <div className="home-nav__more">
            <IconButton
              variant="secondary"
              size="icon-sm"
              icon={ChevronRight}
              label="Kategori seterusnya"
              onClick={() => listRef.current.scrollBy({ left: listRef.current.clientWidth * 0.6, behavior: 'smooth' })}
            />
          </div>
        )}
      </div>
    </nav>
  );
}

function Rail({ section, items }) {
  const trackRef = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const titleId = `${section.id}-title`;

  useEffect(() => {
    const track = trackRef.current;
    const check = () => setEdge({
      start: track.scrollLeft <= 1,
      end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 1,
    });
    check();
    track.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { track.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, []);

  // One card (and the gap after it) per press
  const step = (dir) => {
    const track = trackRef.current;
    const card = track.querySelector('li');
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: dir * ((card?.offsetWidth ?? 400) + gap), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section className="home-rail" id={section.id} aria-labelledby={titleId}>
      <div className="home-rail__head">
        <h2 className="home-rail__title" id={titleId}>{section.title}</h2>
        <Button
          href={section.href ?? `/article/?jenis=${section.status}`}
          as={Link}
          variant="quiet"
          size="lg"
          aria-label={`Lihat lagi: ${section.title}`}
        >
          Lihat lagi
        </Button>
      </div>

      <ul className="home-rail__track" ref={trackRef}>
        {items.map((a) => (
          <li key={a.slug} className="home-rail__item">
            <ArticleCard article={a} />
          </li>
        ))}
      </ul>

      <div className="home-rail__controls">
        <IconButton variant="secondary" icon={ChevronLeft} label={`Sebelumnya: ${section.title}`} disabled={edge.start} onClick={() => step(-1)} />
        <IconButton variant="secondary" icon={ChevronRight} label={`Seterusnya: ${section.title}`} disabled={edge.end} onClick={() => step(1)} />
      </div>
    </section>
  );
}
