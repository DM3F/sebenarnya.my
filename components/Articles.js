'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button, Chip, IconButton, Input, Pagination, Select } from '@sebenarnya/design-system';
import { articles, articleStatus } from '@/data/content';
import { matchesQuery } from '@/lib/searchArticles';
import ArticleCard from '@/components/ArticleCard';
import { scrollPage } from '@/components/SmoothScroll';

// Cards per page: four rows of three (Figma 212-10922)
const PAGE_SIZE = 12;

// Reduced motion: scroll jumps instead of gliding
const smoothOrInstant = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');

const DATE_OPTIONS = [
  { id: 'all', label: 'Semua tarikh' },
  { id: '7', label: '7 hari lepas' },
  { id: '30', label: '30 hari lepas' },
  { id: '90', label: '3 bulan lepas' },
  { id: 'year', label: 'Tahun ini' },
  { id: 'custom', label: 'Pilih tarikh' },
];

// Result order. Titles compare in Malay so A–Z follows the alphabet, ignoring case.
const SORT_OPTIONS = [
  { id: 'newest', label: 'Terkini dahulu', compare: (a, b) => b.date.localeCompare(a.date) },
  { id: 'oldest', label: 'Terawal dahulu', compare: (a, b) => a.date.localeCompare(b.date) },
  { id: 'az', label: 'Tajuk A–Z', compare: (a, b) => a.title.localeCompare(b.title, 'ms', { sensitivity: 'base' }) },
  { id: 'za', label: 'Tajuk Z–A', compare: (a, b) => b.title.localeCompare(a.title, 'ms', { sensitivity: 'base' }) },
];

// Category chips: the four verdicts
const CHIP_IDS = ['palsu', 'penjelasan', 'waspada', 'makluman'];

const pad = (n) => String(n).padStart(2, '0');

// Local date as YYYY-MM-DD, so dates can be compared as plain strings
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Earliest/latest date (YYYY-MM-DD) allowed by the date filter
function dateBounds(range, from, to) {
  const today = new Date();
  if (range === 'custom') return { min: from, max: to };
  if (range === 'year') return { min: `${today.getFullYear()}-01-01` };
  if (range === 'all') return {};
  const start = new Date(today);
  start.setDate(today.getDate() - (Number(range) - 1));
  return { min: toISO(start) };
}

function filterArticles(query, category, range, from, to, sort) {
  const { min, max } = dateBounds(range, from, to);
  const { compare } = SORT_OPTIONS.find((o) => o.id === sort) || SORT_OPTIONS[0];
  return articles
    .filter((a) => matchesQuery(a, query))
    .filter((a) => category === 'all' || a.status === category || a.categories.includes(category))
    .filter((a) => (!min || a.date >= min) && (!max || a.date <= max))
    .sort(compare);
}

/**
 * Artikel page.
 * Hero: title on the left, lead on the right.
 * Filters: category chips on the left; result count, date range and sort on the right.
 *   A keyword from the Utama search (?q=) shows as a removable chip.
 * Results: a 3-column card grid, 12 per page, with pagination under it.
 */
export default function Articles() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [range, setRange] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [ready, setReady] = useState(false); // URL state (?q=, ?page=) has been read
  const gridRef = useRef(null);

  // Category row scrolling: which arrows can be used
  const barRef = useRef(null);
  const [scroll, setScroll] = useState({ overflow: false, prev: false, next: false });

  const updateScroll = () => {
    const bar = barRef.current;
    if (!bar) return;
    const max = bar.scrollWidth - bar.clientWidth;
    setScroll({ overflow: max > 1, prev: bar.scrollLeft > 1, next: bar.scrollLeft < max - 1 });
  };

  const scrollBar = (dir) => {
    const bar = barRef.current;
    bar.scrollBy({ left: dir * bar.clientWidth * 0.7, behavior: smoothOrInstant() });
  };

  useEffect(() => {
    updateScroll();
    const observer = new ResizeObserver(updateScroll);
    observer.observe(barRef.current);
    return () => observer.disconnect();
  }, []);

  // Keyword from the hero search (/article?q=...) and the page (?page=2), so a page can be shared or reloaded
  const restored = useRef(false);
  const lastFilters = useRef(JSON.stringify(['', 'all', 'all', '', '', 'newest']));
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setQuery(q);
    const n = parseInt(params.get('page'), 10);
    if (n > 1) setPage(n);
    // ?jenis=palsu from Utama's "Lihat lagi": open with that kind of check selected
    const jenis = params.get('jenis');
    const kind = jenis && articleStatus[jenis] ? jenis : 'all';
    if (kind !== 'all') setCategory(kind);
    lastFilters.current = JSON.stringify([q || '', kind, 'all', '', '', 'newest']); // the ?q= / ?jenis= just restored is not a new filter
    restored.current = true;
    setReady(true);
  }, []);

  // Keep ?q= in the URL in sync, so the results can be shared or reloaded
  const changeQuery = (value) => {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set('q', value.trim());
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  };

  const list = filterArticles(query, category, range, from, to, sort);
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const shown = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  // Any filter change starts again from page 1 (compared by value, so restoring ?q= on load keeps ?page=)
  const filters = JSON.stringify([query, category, range, from, to, sort]);
  useEffect(() => {
    if (!ready || filters === lastFilters.current) return;
    lastFilters.current = filters;
    setPage(1);
  }, [filters, ready]);

  // Keep ?page= in the URL in sync (page 1 has none)
  useEffect(() => {
    if (!restored.current) return;
    const url = new URL(window.location.href);
    if (current > 1) url.searchParams.set('page', String(current));
    else url.searchParams.delete('page');
    window.history.replaceState(null, '', url);
  }, [current]);

  // New page: bring the top of the grid back under the header
  const goTo = (n) => {
    setPage(n);
    const grid = gridRef.current;
    if (!grid) return;
    const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollPage(grid.getBoundingClientRect().top + window.scrollY - head - 24, { immediate: reduce });
  };
  const chips = CHIP_IDS.map((id) => ({ id, label: articleStatus[id]?.label ?? id }));

  const reset = () => {
    changeQuery('');
    setCategory('all');
    setRange('all');
    setFrom('');
    setTo('');
    setSort('newest');
  };

  return (
    <section className="articles">
      <header className="articles-hero">
        <h1 className="articles-hero__title">
          <span>Setiap dakwaan tular,</span> <span>ada jawapannya.</span>
        </h1>
        <p className="articles-hero__lead">
          Telusuri semua semakan yang disahkan bersama agensi kerajaan. Tapis mengikut kategori atau tarikh, kemudian baca
          penjelasan penuh sebelum anda mempercayai atau menghantar sesuatu.
        </p>
      </header>

      <div className="articles-filters">
        <div className="articles-toolbar">
          {/* Category chips: one line, scrolls sideways with the arrows when it overflows */}
          <div className={`articles-chips${scroll.overflow ? ' has-overflow' : ''}`}>
            <IconButton
              icon={ChevronLeft}
              label="Kategori sebelumnya"
              className="articles-chips__arrow"
              disabled={!scroll.prev}
              onClick={() => scrollBar(-1)}
            />

            <div
              className={`articles-chips__bar${scroll.prev ? ' fade-start' : ''}${scroll.next ? ' fade-end' : ''}`}
              ref={barRef}
              role="toolbar"
              aria-label="Tapis mengikut kategori"
              onScroll={updateScroll}
            >
              {[{ id: 'all', label: 'Semua' }, ...chips].map((c) => (
                <Chip
                  key={c.id}
                  dot={articleStatus[c.id] ? c.id : undefined}
                  pressed={category === c.id}
                  onClick={(e) => {
                    setCategory(c.id);
                    e.currentTarget.scrollIntoView({ behavior: smoothOrInstant(), block: 'nearest', inline: 'nearest' });
                  }}
                >
                  {c.label}
                </Chip>
              ))}
            </div>

            <IconButton
              icon={ChevronRight}
              label="Kategori seterusnya"
              className="articles-chips__arrow"
              disabled={!scroll.next}
              onClick={() => scrollBar(1)}
            />
          </div>

          <div className="articles-toolbar__side">
            {query.trim() && (
              <Button variant="outline" size="sm" iconEnd={X} onClick={() => changeQuery('')} aria-label={`Padam carian “${query.trim()}”`}>
                “{query.trim()}”
              </Button>
            )}
            <p className="articles-count" aria-live="polite">{list.length} artikel</p>

            <Select pill aria-label="Tapis mengikut tarikh" value={range} onChange={(e) => setRange(e.target.value)} className="articles-select">
              {DATE_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </Select>

            <Select pill aria-label="Susun mengikut" value={sort} onChange={(e) => setSort(e.target.value)} className="articles-select">
              {SORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </Select>
          </div>
        </div>

        {range === 'custom' && (
          <div className="articles-range">
            <label className="ui-field">
              <span className="ui-label">Dari</span>
              <Input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label className="ui-field">
              <span className="ui-label">Hingga</span>
              <Input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
            </label>
          </div>
        )}

      </div>

      {/* Results */}
      {list.length > 0 ? (
        <div className="articles-results" ref={gridRef}>
          {/* Keyed by page so a new page's cards enter together (a short staggered rise) */}
          <ul className="articles-grid" key={`${current}-${category}-${range}-${sort}-${query}`}>
            {shown.map((a, i) => (
              <li key={a.slug} style={{ '--i': i }}>
                <ArticleCard article={a} />
              </li>
            ))}
          </ul>
          <Pagination page={current} pageCount={pageCount} onPageChange={goTo} label="Halaman artikel" className="articles-pagination" />
        </div>
      ) : (
        <div className="articles-empty" role="status">
          <p>
            {query.trim()
              ? `Tiada artikel dijumpai untuk “${query.trim()}”. Cuba kata kunci lain atau ubah tapisan.`
              : 'Tiada artikel untuk tapisan ini.'}
          </p>
          <Button variant="outline" onClick={reset}>Set semula tapisan</Button>
        </div>
      )}
    </section>
  );
}

