import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Carousel from '@/components/Carousel';
import HomeSections from '@/components/HomeSections';
import Viewership from '@/components/Viewership';
import Collaborators from '@/components/Collaborators';
import LatestBand from '@/components/LatestBand';
import Footer from '@/components/Footer';
import PageEnter from '@/components/PageEnter';

// Utama (Figma Portal "Utama", 58-2085): intro and search, the carousel, a rail per kind of check,
// Tentang ringkas with the agency logos, the WSIS band, then the campaign banner and the footer.
export default function HomePage() {
  return (
    <div className="site">
      <Header />

      <main className="main main--roomy" id="main" tabIndex={-1}>
        <Hero />
        <Carousel />
        <HomeSections />

        <section className="home-about" aria-labelledby="viewership-title">
          <Viewership />
          <Collaborators />
        </section>

        <div className="home-band">
          <LatestBand />
        </div>
      </main>

      <Footer />

      <PageEnter />
    </div>
  );
}
