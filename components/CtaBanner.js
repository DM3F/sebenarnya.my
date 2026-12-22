import { Button } from '@sebenarnya/design-system';
import { claimLink, footerCta } from '@/data/content';
import { withBase } from '@/lib/basePath';
import { img } from '@/lib/img';

// Campaign band above the footer (Figma CtaBanner 76-3940, Photo): a dark media card inset in the
// page gutter, the campaign photo behind a left-to-right scrim, title, lead and one light button.
export default function CtaBanner() {
  return (
    <section className="cta-banner" aria-labelledby="cta-banner-title">
      <div className="cta-banner__card">
        <img className="cta-banner__photo" {...img(footerCta.image, '(max-width: 1440px) 100vw, 1248px')} alt="" loading="lazy" />
        <div className="cta-banner__text">
          <h2 className="cta-banner__title" id="cta-banner-title">
            {footerCta.title.map((line) => <span key={line}>{line}</span>)}
          </h2>
          <p className="cta-banner__lead">{footerCta.lead}</p>
        </div>
        <Button href={withBase(claimLink.href)} variant="media">{claimLink.label}</Button>
      </div>
    </section>
  );
}
