import Link from 'next/link';
import LatestBand from '@/components/LatestBand';
import { StoryCard } from '@sebenarnya/design-system';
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

function story(article) {
  return {
    href: articleHref(article),
    linkAs: Link,
    title: article.title,
    alt: article.alt,
    verdict: { type: article.status, label: articleStatus[article.status]?.label },
    date: article.date,
    dateLabel: formatDate(article.date),
  };
}

// The newest check: a large photo, then verdict, source and date, the title and the first lines
// of the finding.
function LeadStory({ article }) {
  return (
    <StoryCard
      variant="lead"
      {...story(article)}
      image={img(article.image, '(max-width: 900px) 100vw, 60vw')}
      source={agencyParts(article.agency.name).short}
      summary={article.lead}
    />
  );
}

// A compact row: a small photo, verdict and date, the title.
function Row({ article }) {
  return <StoryCard variant="row" {...story(article)} image={img(article.image, '160px')} />;
}
