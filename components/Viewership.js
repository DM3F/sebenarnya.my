'use client';

import { Badge, Button } from '@/components/ui';
import { viewership } from '@/data/content';
import { withBase } from '@/lib/basePath';
import CountUp from '@/components/CountUp';
import { imgUrl } from '@/lib/img';

// Utama › "Mengapa Sebenarnya.my" (Figma 45-9801).
// Row 1: question on the leading side, the statement on the trailing side (ink, then muted).
// Row 2: the About link, a hairline and the "since" line.
// Row 3: three stat cards, numbered /01–/03; the last one sits on a photo. Numbers count up.
export default function Viewership() {
  const { eyebrow, title, lead, since, cta, stats } = viewership;

  return (
    <section className="viewership container" aria-labelledby="viewership-title">
      {/* Eyebrow across the top; the question and the statement start on the same line */}
      <div className="viewership-head">
        <Badge variant="eyebrow" className="viewership-eyebrow">{eyebrow}</Badge>
        <h2 className="viewership-title" id="viewership-title">{title}</h2>
        <p className="viewership-lead">
          <span className="viewership-lead__ink">{lead.strong}</span> <span>{lead.muted}</span>
        </p>
      </div>

      <div className="viewership-actions">
        <Button href={withBase('/about-us/')}>{cta}</Button>
        <p className="viewership-since">
          {since[0]}
          <br />
          {since[1]}
        </p>
      </div>

      <dl className="viewership-stats">
        {stats.map((s, i) => (
          <div
            key={s.text}
            className={s.image ? 'viewership-stat viewership-stat--image' : 'viewership-stat'}
            style={s.image ? { backgroundImage: `url(${imgUrl(withBase(s.image), 800)})` } : undefined}
          >
            <span className="viewership-stat__index" aria-hidden="true">/{String(i + 1).padStart(2, '0')}</span>
            <div className="viewership-stat__body">
              <dt>
                <CountUp value={s.value} sep={s.sep} />
                {s.suffix}
                {s.unit && <small> {s.unit}</small>}
              </dt>
              <dd>{s.text}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
