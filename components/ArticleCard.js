import Link from 'next/link';
import { StoryCard } from '@sebenarnya/design-system';
import MorphLink from '@/components/MorphLink';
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

// The library StoryCard (card): the title link covers the whole card. `headingLevel` follows the
// page outline (h3 under a section h2 by default). `morph`: the dark card that turns into this one
// on hover (related fact-checks under an article).
export default function ArticleCard({ article, headingLevel = 3, morph = false }) {
  const Card = morph ? MorphLink : StoryCard;
  return (
    <Card
      href={articleHref(article)}
      linkAs={morph ? undefined : Link}
      title={article.title}
      image={img(article.image, '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 400px')}
      alt={article.alt}
      verdict={{ type: article.status, label: articleStatus[article.status]?.label }}
      date={article.date}
      dateLabel={formatDate(article.date)}
      mediaExtra={<AgencyAvatar agency={article.agency} />}
      headingLevel={headingLevel}
    />
  );
}
