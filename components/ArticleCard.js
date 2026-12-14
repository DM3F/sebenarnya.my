import Link from 'next/link';
import { Verdict } from '@sebenarnya/design-system';
import { articleStatus } from '@/data/content';
import { agencyInitials, articleHref, formatDate } from '@/lib/articles';
import { img } from '@/lib/img';

// Fact-check card used on Artikel and on Utama › Semakan fakta terkini: photo with the agency mark,
// verdict + date, title.

function AgencyAvatar({ agency }) {
  return (
    <span className="agency-avatar" title={agency.name}>
      {agency.image ? (
        <img src={agency.image} alt={agency.name} loading="lazy" />
      ) : (
        <span className="agency-avatar__initials" role="img" aria-label={agency.name}>
          {agencyInitials(agency.name)}
        </span>
      )}
    </span>
  );
}

// The title link stretches over the whole card, so the card is one click target.
// `headingLevel` follows the page outline (h3 under a section h2 by default).
export default function ArticleCard({ article, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`;
  return (
    <article className="articles-card">
      <div className="articles-card__media">
        <img {...img(article.image, '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 400px')} alt={article.alt} loading="lazy" />
        <AgencyAvatar agency={article.agency} />
      </div>
      <div className="articles-card__body">
        <p className="articles-card__meta">
          <Verdict type={article.status} variant="tint" label={articleStatus[article.status]?.label} />
          <time dateTime={article.date} className="articles-card__when">{formatDate(article.date)}</time>
        </p>
        <Heading className="articles-card__title">
          <Link href={articleHref(article)} className="card-link">{article.title}</Link>
        </Heading>
      </div>
    </article>
  );
}
