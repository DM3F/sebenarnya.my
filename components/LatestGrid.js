import Link from 'next/link';
import LatestBand from '@/components/LatestBand';
import { Verdict } from '@sebenarnya/design-system';
import { articleStatus, articles, heroSlides } from '@/data/content';
import { agencyParts, articleHref, formatDate } from '@/lib/articles';
import { img } from '@/lib/img';

const ROWS = 5; // the lead story plus five rows: six checks, then "Semua artikel"

// Utama › "Semakan fakta terkini": one lead story and a compact list, then the band (WSIS award,
// slides, the six stages of a check). Checks already featured in the carousel above are skipped,
// so nothing shows twice. Everything older lives on the Artikel page.
export default function LatestGrid() {
  const featured = new Set(heroSlides.map((s) => s.slug));
  const latest = [...articles]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((a) => !featured.has(a.slug))
    .slice(0, ROWS + 1);
  const [lead, ...rows] = latest;

  return (
    <section className="latest-checks latest-grid" aria-labelledby="latest-checks-title">
      <div className="latest-grid__body">
        <div className="latest-grid__head">
          <h2 id="latest-checks-title" className="latest-checks__title">Semakan fakta terkini</h2>
          <Link href="/article/" className="latest-grid__all">Semua artikel</Link>
        </div>

        <div className="latest-grid__news">
          <LeadStory article={lead} />
          <ol className="latest-list">
            {rows.map((a) => (
              <li key={a.slug}>
                <Row article={a} />
              </li>
            ))}
          </ol>
        </div>

        <LatestBand />
      </div>
    </section>
  );
}

function Meta({ article, source }) {
  return (
    <p className="latest-meta">
      <Verdict type={article.status} variant="tint" label={articleStatus[article.status]?.label} />
      <span>
        {source && <>{agencyParts(article.agency.name).short}, </>}
        <time dateTime={article.date}>{formatDate(article.date)}</time>
      </span>
    </p>
  );
}

// The newest check: a large photo, then verdict, source and date, the title and the first lines
// of the finding. The title link covers the whole story.
function LeadStory({ article }) {
  return (
    <article className="latest-lead">
      <div className="latest-lead__media">
        <img {...img(article.image, '(max-width: 900px) 100vw, 60vw')} alt={article.alt} loading="lazy" />
      </div>
      <Meta article={article} source />
      <h3 className="latest-lead__title">
        <Link href={articleHref(article)} className="card-link">{article.title}</Link>
      </h3>
      <p className="latest-lead__text">{article.lead}</p>
    </article>
  );
}

// A compact row: a small photo, verdict and date, the title.
function Row({ article }) {
  return (
    <article className="latest-row">
      <div className="latest-row__media">
        <img {...img(article.image, '160px')} alt="" loading="lazy" />
      </div>
      <div className="latest-row__body">
        <Meta article={article} />
        <h3 className="latest-row__title">
          <Link href={articleHref(article)} className="card-link">{article.title}</Link>
        </h3>
      </div>
    </article>
  );
}
