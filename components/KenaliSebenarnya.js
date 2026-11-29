import { Trophy } from 'lucide-react';
import { Badge } from '@/components/ui';
import CountUp from '@/components/CountUp';
import SocialPeek from '@/components/SocialPeek';
import { articles, articleStatus, kenali } from '@/data/content';

// "Kenali Sebenarnya.my" (Figma 49-12681), two rows of cards:
//   1. Social + channels card | verification hub card (articles count + share of each verdict)
//   2. WSIS 2026 photo        | ink award card
// Copy follows the portal's real milestones: WSIS Prizes 2026 Champion, the one-stop verification
// hub since March 2017, AIFA on WhatsApp and the portal, Telegram and social media channels.
// Share of fact-checks per verdict, from the site's own articles (rounded, largest remainder, so
// the four always add up to 100). Order as the client listed them.
const VERDICTS = ['penjelasan', 'palsu', 'makluman', 'waspada'];

function verdictShares() {
  const total = articles.length || 1;
  const raw = VERDICTS.map((status) => ({ status, exact: (100 * articles.filter((a) => a.status === status).length) / total }));
  const rows = raw.map((r) => ({ ...r, pct: Math.floor(r.exact) }));
  let left = 100 - rows.reduce((n, r) => n + r.pct, 0);
  [...rows].sort((a, b) => (b.exact % 1) - (a.exact % 1)).forEach((r) => { if (left-- > 0) r.pct += 1; });
  return rows;
}

export default function KenaliSebenarnya() {
  const { channels, hub, award } = kenali;
  const shares = verdictShares();

  return (
    <section className="kenali" aria-labelledby="kenali-title">
      <div className="kenali__head">
        <Badge variant="eyebrow" className="kenali__eyebrow">{kenali.eyebrow}</Badge>
        <h2 className="kenali__title" id="kenali-title">{kenali.title}</h2>
        <p className="kenali__lead">{kenali.lead}</p>
      </div>

      <div className="kenali__row kenali__row--top">
        <article className="kenali__card kenali__card--social">
          <div className="kenali__card-head">
            <h3 className="kenali__card-title">{channels.title}</h3>
            <p className="kenali__card-text">{channels.text}</p>
          </div>
          <SocialPeek className="kenali__social" />
          <dl className="kenali__channels">
            {channels.items.map((c) => (
              <div key={c.label}>
                <dt>{c.label}</dt>
                <dd>{c.value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <article className="kenali__card kenali__card--hub">
          <div className="kenali__hub-head">
            <div className="kenali__hub-copy">
              <p className="kenali__hub-eyebrow">{hub.eyebrow}</p>
              <h3 className="kenali__hub-title">{hub.title}</h3>
              <p className="kenali__card-text">{hub.text}</p>
            </div>
            <p className="kenali__hub-stat">
              <span className="kenali__hub-number"><CountUp value={hub.value} sep /></span>
              <span className="kenali__hub-unit">{hub.unit}</span>
            </p>
          </div>
          <figure className="kenali__chart">
            <figcaption className="kenali__chart-title">{hub.chartTitle}</figcaption>
            {/* 100 dots, one per percent, filled verdict by verdict (decorative: the legend carries the numbers) */}
            <ol className="kenali__dots" aria-hidden="true">
              {shares.flatMap((v) => Array.from({ length: v.pct }, (_, i) => <li key={`${v.status}-${i}`} data-v={v.status} />))}
            </ol>
            {/* Legend: swatch + verdict + share, under the dots, in the order they fill */}
            <ul className="kenali__legend">
              {shares.map((v) => (
                <li key={v.status} data-v={v.status}>
                  <span className="kenali__swatch" aria-hidden="true" />
                  <span className="kenali__legend-label">{articleStatus[v.status]?.label}</span>
                  <span className="kenali__legend-value">{v.pct}%</span>
                </li>
              ))}
            </ul>
          </figure>
        </article>
      </div>

      <div className="kenali__row kenali__row--bottom">
        <figure className="kenali__card kenali__card--photo">
          <img src={award.image} alt={award.alt} loading="lazy" />
        </figure>

        <article className="kenali__card kenali__card--award">
          <Badge variant="eyebrow" icon={Trophy} className="kenali__award-eyebrow">
            {award.eyebrow}
          </Badge>
          <div className="kenali__award-body">
            <h3 className="kenali__award-title">{award.title}</h3>
            <p className="kenali__award-text">
              {award.text[0]} <strong>{award.strong}</strong> {award.text[1]}
            </p>
            <p className="kenali__award-text">{award.more}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
