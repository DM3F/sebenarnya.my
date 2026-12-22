'use client';

import { Button } from '@sebenarnya/design-system';
import { viewership } from '@/data/content';
import { withBase } from '@/lib/basePath';
import CountUp from '@/components/CountUp';
import { imgUrl } from '@/lib/img';

// Utama › Tentang ringkas (Figma Portal "Utama", 58-2671).
// Row 1: the title on the leading side, the statement (muted) on the trailing side.
// Row 2: the About button. Row 3: three stat tiles; the last one sits on a photo. Numbers count up.
export default function Viewership() {
  const { title, lead, cta, stats } = viewership;

  return (
    <div className="viewership">
      <div className="viewership-head">
        <h2 className="viewership-title" id="viewership-title">{title}</h2>
        <p className="viewership-lead">{lead}</p>
      </div>

      <Button href={withBase('/about-us/')} className="viewership-cta">{cta}</Button>

      <dl className="viewership-stats">
        {stats.map((s) => (
          <div
            key={s.text}
            className={s.image ? 'viewership-stat viewership-stat--image' : 'viewership-stat'}
            style={s.image ? { backgroundImage: `url(${imgUrl(withBase(s.image), 800)})` } : undefined}
          >
            <dt>
              <CountUp value={s.value} sep={s.sep} />
              {s.suffix}
              {s.unit && <small> {s.unit}</small>}
            </dt>
            <dd>{s.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
