import Link from 'next/link';
import { Verdict } from '@/components/ui';
import ShareButton from '@/components/ShareButton';
import { articleStatus } from '@/data/content';
import { withBase } from '@/lib/basePath';
import { agencyInitials, articleHref, formatDate, readingMinutes } from '@/lib/articles';

// Fact-check card used on Artikel and on Utama › Semakan fakta terkini: photo with the agency mark,
// share button, verdict + date + reading time, title.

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
        <img src={article.image} alt={article.alt} loading="lazy" />
        <AgencyAvatar agency={article.agency} />
      </div>
      <ShareButton compact title={article.title} href={withBase(`${articleHref(article)}/`)} className="articles-card__share" />
      <div className="articles-card__body">
        <p className="articles-card__meta">
          <Verdict type={article.status} variant="tint" label={articleStatus[article.status]?.label} />
          {/* date · reading time wrap as one unit, never leaving a dot at a line end */}
          <span className="articles-card__when">
            <time dateTime={article.date}>{formatDate(article.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{readingMinutes(article)} minit bacaan</span>
          </span>
        </p>
        <Heading className="articles-card__title">
          <Link href={articleHref(article)} className="card-link">{article.title}</Link>
        </Heading>
      </div>
    </article>
  );
}
