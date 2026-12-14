import Link from 'next/link';
import ShareButton from './ShareButton';
import { agencyParts, formatDate } from '@/lib/articles';
import { ArrowLeft } from 'lucide-react';
import { Icon } from '@sebenarnya/design-system';
import { Verdict } from '@sebenarnya/design-system';
import { img } from '@/lib/img';

/**
 * Article detail.
 * Back link, verdict pill, title, subtitle, meta + share,
 * 1100×550 image, then the 514px reading column with the lead.
 */
export default function ArticleDetail({ article }) {
  const { short, full } = agencyParts(article.agency.name);

  return (
    <article className="post-page">
      <header className="post-head">
        <Link className="post-back" href="/article">
          <Icon icon={ArrowLeft} />
          Semua artikel
        </Link>

        <div className="post-tags">
          <Verdict type={article.status} variant="tint" />
        </div>

        <h1 className="post-title">{article.title}</h1>
        <p className="post-subtitle">Penjelasan rasmi daripada {full} ({short}).</p>

        <div className="post-meta">
          <span>
            Tular: <time dateTime={article.date}>{formatDate(article.date)}</time>
            <span aria-hidden="true"> · </span>
            Sumber: {short}
          </span>
          <ShareButton title={article.title} />
        </div>

        <img className="post-image" {...img(article.image, '(max-width: 1140px) 100vw, 1100px')} alt={article.alt} width="1100" height="550" fetchPriority="high" />
      </header>

      <div className="post-body">
        <p className="post-lead">{article.lead}</p>
      </div>
    </article>
  );
}
