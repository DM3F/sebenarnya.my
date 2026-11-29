import { Trophy } from 'lucide-react';
import { Badge, Verdict } from '@/components/ui';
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
const AXIS = [0, 20, 40, 60];
const AXIS_MAX = AXIS[AXIS.length - 1];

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
            <div className="kenali__plot">
              <ol className="kenali__axis" aria-hidden="true">
                {AXIS.map((t) => (
                  <li key={t} style={{ '--at': t / AXIS_MAX }}>{t}%</li>
                ))}
              </ol>
              <ol className="kenali__bars" style={{ '--v-max': Math.max(...shares.map((v) => v.pct)) / AXIS_MAX }}>
                {shares.map((v) => (
                  <li key={v.status} className={`kenali__bar kenali__bar--${v.status}`} style={{ '--v': v.pct / AXIS_MAX }}>
                    <span className="kenali__bar-col">
                      <span className="kenali__bar-value">{v.pct}%</span>
                      <span className="kenali__bar-track" aria-hidden="true">
                        <span className="kenali__bar-fill" />
                      </span>
                    </span>
                    <Verdict type={v.status} variant="tint" label={articleStatus[v.status]?.label} className="kenali__bar-label" />
                  </li>
                ))}
              </ol>
            </div>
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
