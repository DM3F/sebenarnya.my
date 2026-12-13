import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react';
import Button from './Button';
import Icon from './Icon';

// 1 … 4 5 6 … 20: first, last, and `siblings` pages either side of the current one
export function pageList(page, count, siblings = 1) {
  // Few pages: show them all; a gap would hide only one or two numbers
  if (count <= 2 * siblings + 4) return Array.from({ length: count }, (_, i) => i + 1);
  const near = [];
  for (let d = -siblings; d <= siblings; d++) near.push(page + d);
  const keep = new Set([1, count, ...near].filter((n) => n >= 1 && n <= count));
  const out = [];
  let prev = 0;
  for (const n of [...keep].sort((a, b) => a - b)) {
    if (n - prev > 1) out.push(n - prev === 2 ? prev + 1 : 'gap-' + n);
    out.push(n);
    prev = n;
  }
  return out;
}

/**
 * Pagination — move through pages of a list. Compact: square tiles on a muted fill, the current
 * page in ink (never red: brand.md T2), and icon-only previous / next tiles that only appear when
 * there is a page to go to.
 *   page (1-based) · pageCount · onPageChange(page) · label (names the nav)
 *   href(page) renders links instead of buttons (for server-rendered lists).
 */
export default function Pagination({ page, pageCount, onPageChange, href, label = 'Penomboran halaman', className = '' }) {
  if (pageCount <= 1) return null;
  const go = (n) => (href ? { href: href(n) } : { onClick: () => onPageChange?.(n) });
  const list = (siblings, mod) => (
    <ul className={`ui-pagination__list ui-pagination__list--${mod}`}>
      {page > 1 && (
        <li>
          <Button variant="secondary" size="icon" className="ui-pagination__item" aria-label="Halaman sebelumnya" {...go(page - 1)}>
            <Icon icon={ChevronLeft} />
          </Button>
        </li>
      )}
      {pageList(page, pageCount, siblings).map((n) => (
        <li key={n}>
          {typeof n === 'string' ? (
            <span className="ui-pagination__ellipsis" aria-hidden="true"><Icon icon={Ellipsis} /></span>
          ) : (
            <Button
              variant={n === page ? 'filled' : 'secondary'}
              size="icon"
              className="ui-pagination__item"
              aria-current={n === page ? 'page' : undefined}
              aria-label={`Halaman ${n}`}
              {...go(n)}
            >
              {n}
            </Button>
          )}
        </li>
      ))}
      {page < pageCount && (
        <li>
          <Button variant="secondary" size="icon" className="ui-pagination__item" aria-label="Halaman seterusnya" {...go(page + 1)}>
            <Icon icon={ChevronRight} />
          </Button>
        </li>
      )}
    </ul>
  );
  // Two lists, one shown at a time by CSS: the phone one keeps only first · current · last.
  return (
    <nav aria-label={label} className={`ui-pagination ${className}`.trim()}>
      {list(1, 'full')}
      {list(0, 'compact')}
    </nav>
  );
}
