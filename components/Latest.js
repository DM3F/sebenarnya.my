import ArticleCard from '@/components/ArticleCard';
import { articles, articleStatus } from '@/data/content';

const COUNT = 6; // two rows of three on desktop, like each block on Utama

const DEFAULT_HEAD = {
  title: 'Semakan fakta terkini',
  lead: 'Setiap jawapan disahkan terus oleh kementerian dan agensi berkaitan.',
};

/**
 * Fact-checks under an article (`status` + `exclude`): the newest ones with the same verdict,
 * headed by `articleStatus[status].related`, in the same card grid as Utama and Artikel.
 */
export default function Latest({ status, exclude }) {
  const list = articles
    .filter((a) => (!status || a.status === status) && a.slug !== exclude)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, COUNT);
  const head = (status && articleStatus[status]?.related) || DEFAULT_HEAD;
  if (!list.length) return null;

  return (
    <section className="latest-checks latest-related" aria-labelledby="latest-checks-title">
      <div className="latest-checks__head">
        <h2 id="latest-checks-title" className="latest-checks__title">{head.title}</h2>
        <p className="latest-checks__lead">{head.lead}</p>
      </div>
      <ul className="articles-grid">
        {list.map((a) => (
          <li key={a.slug}>
            <ArticleCard article={a} morph />
          </li>
        ))}
      </ul>
    </section>
  );
}
