import ArticleCard from '@/components/ArticleCard';
import { articles } from '@/data/content';

const COUNT = 8; // two rows of four on desktop

// Utama › "Semakan fakta terkini" (Figma 49-13805): the eight newest fact-checks in the Artikel
// page's hairline grid (same card: photo, agency mark, share, verdict · date · reading time, title).
// The article page keeps the gliding carousel (components/Latest.js) for same-verdict checks.
export default function LatestGrid() {
  const latest = [...articles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, COUNT);

  return (
    <section className="latest-checks latest-grid" aria-labelledby="latest-checks-title">
      <div className="latest-checks__head">
        <h2 id="latest-checks-title" className="latest-checks__title">Semakan fakta terkini</h2>
        <p className="latest-checks__lead">Setiap jawapan disahkan terus oleh kementerian dan agensi berkaitan.</p>
      </div>
      <div className="latest-grid__frame">
        <ul className="articles-grid">
          {latest.map((a) => (
            <li key={a.slug}>
              <ArticleCard article={a} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
