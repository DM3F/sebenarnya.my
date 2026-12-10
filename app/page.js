import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Carousel from '@/components/Carousel';
import LatestGrid from '@/components/LatestGrid';
import Footer from '@/components/Footer';
import Viewership from '@/components/Viewership';
import Collaborators from '@/components/Collaborators';
import PageEnter from '@/components/PageEnter';

export default function HomePage() {
  return (
    <div className="site">
      {/* Header */}
      <Header />

      <main className="main main--roomy" id="main" tabIndex={-1}>
        {/* Hero + latest fact-checks slider */}
        <Hero />

        {/* Carousel */}
        <Carousel />

        {/* Latest fact-checks: six, the award / social / process band, six more */}
        <LatestGrid />

        {/* Agency logos: official statements come from these sources */}
        <Collaborators />

        {/* Tentang ringkas: statement and stats — last, just before the footer */}
        <Viewership />

      </main>

      {/* Footer */}
      <Footer />

      <PageEnter />
    </div>
  );
}
