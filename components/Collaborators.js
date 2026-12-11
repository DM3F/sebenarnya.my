import { partners } from '@/data/content';

// Endless ticker of agency logo cards, full width.
// The list is rendered twice and the track slides from -50% to 0 (CSS), so it moves left to right
// and loops seamlessly. It pauses on hover and while it has keyboard focus.
export default function Collaborators() {
  return (
    <section className="partners container" aria-label="Sumber kenyataan rasmi">
      <div className="partners-inner">
        {/* Focusable so a keyboard user can stop the motion: Tab in pauses it, Tab out resumes */}
        <div className="partners-ticker" tabIndex={0} role="region" aria-label="Logo agensi rakan, bergerak; fokus untuk jeda">
          <ul className="partners-track">
            {[...partners, ...partners].map((p, i) => {
              const copy = i >= partners.length; // second set is only there for the loop
              return (
                <li key={i} className="partners-logo" aria-hidden={copy || undefined}>
                  <img src={p.logo} alt={copy ? '' : p.name} title={p.name} height="40" />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
