import ArticleCard from '@/components/ArticleCard';
import LatestBand from '@/components/LatestBand';
import { articles } from '@/data/content';

const BLOCK = 6; // two rows of three on desktop, above and below the band

// Utama › "Semakan fakta terkini" (Figma 113-1180): the twelve newest fact-checks in the Artikel
// page's grid, six above and six below a band (WSIS award, slides, the six stages of a check).
// The article page keeps the gliding carousel (components/Latest.js) for same-verdict checks.
export default function LatestGrid() {
  const latest = [...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, BLOCK * 2);
  const block = (list) => (
    <ul className="articles-grid">
      {list.map((a) => (
        <li key={a.slug}>
          <ArticleCard article={a} />
        </li>
      ))}
    </ul>
  );

  return (
    <section className="latest-checks latest-grid" aria-labelledby="latest-checks-title">
      <div className="latest-checks__head">
        <h2 id="latest-checks-title" className="latest-checks__title">Semakan fakta terkini</h2>
        <p className="latest-checks__lead">Setiap jawapan disahkan terus oleh kementerian dan agensi berkaitan.</p>
      </div>
      <div className="latest-grid__body">
        {block(latest.slice(0, BLOCK))}
        <LatestBand />
        {block(latest.slice(BLOCK))}
      </div>
    </section>
  );
}
