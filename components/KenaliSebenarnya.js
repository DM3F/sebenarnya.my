import { Trophy } from 'lucide-react';
import { Badge } from '@/components/ui';
import CountUp from '@/components/CountUp';
import SocialPeek from '@/components/SocialPeek';
import { kenali } from '@/data/content';

// "Kenali Sebenarnya.my" (Figma 49-12681), two rows of cards:
//   1. Social + channels card | verification hub card (articles count + one dot per month since launch)
//   2. WSIS 2026 photo        | ink award card
// Copy follows the portal's real milestones: WSIS Prizes 2026 Champion, the one-stop verification
// hub since March 2017, AIFA on WhatsApp and the portal, Telegram and social media channels.
// One entry per year from launch to now, twelve months each: 'on' (live), 'now' (latest) or 'off'
function years(since, until) {
  const out = [];
  for (let year = since.year; year <= until.year; year++) {
    const months = Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      if ((year === since.year && m < since.month) || (year === until.year && m > until.month)) return 'off';
      return year === until.year && m === until.month ? 'now' : 'on';
    });
    out.push({ year, months });
  }
  return out;
}

export default function KenaliSebenarnya() {
  const { channels, hub, award } = kenali;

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
          <figure className="kenali__months">
            <figcaption className="sr-only">{hub.summary}</figcaption>
            <ol className="kenali__years" aria-hidden="true">
              {years(hub.since, hub.until).map(({ year, months }, y, all) => (
                <li key={year} className="kenali__year" style={{ '--o': (0.3 + (0.7 * y) / (all.length - 1)).toFixed(2) }}>
                  <span className="kenali__year-dots">
                    {months.map((state, m) => (
                      <i key={m} data-state={state} />
                    ))}
                  </span>
                  <span className="kenali__year-label">{year}</span>
                </li>
              ))}
            </ol>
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
