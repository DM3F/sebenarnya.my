import Verdict from './Verdict';

/**
 * StoryCard — one fact-check story, in the three shapes the site uses. The title link stretches
 * over the whole story, so the story is one target; the ring shows on the story, not the link.
 *   variant: card (default) · a framed card, photo on top (Artikel grid, "terkait")
 *            lead · large 3:2 photo, title in heading size, a 3-line summary (Utama's newest check)
 *            row  · a 4:3 thumbnail beside meta and title (Utama's list)
 *   href · title · image: <img> props ({ src, srcSet, sizes, width, height }) · alt
 *   verdict: { type, label } · date (ISO) · dateLabel ("29 Okt 2026") · source ("KPM", shown before the date)
 *   summary (lead only) · mediaExtra: a node over the photo (e.g. the agency avatar)
 *   headingLevel: 3 (default) · linkAs: the link component (e.g. next/link), default <a>
 * Titles stop at 2 lines on phones (…); the full title stays in the link text.
 */
export default function StoryCard({
  variant = 'card', href, title, image, alt = '', verdict, date, dateLabel, source, summary, mediaExtra,
  headingLevel = 3, linkAs: LinkTag = 'a', className = '',
}) {
  const Heading = `h${headingLevel}`;
  return (
    <article className={`ui-story ui-story--${variant} ${className}`.trim()}>
      <div className="ui-story__media">
        {image && <img {...image} alt={variant === 'row' ? '' : alt} loading="lazy" />}
        {mediaExtra}
      </div>
      <div className="ui-story__body">
        <p className="ui-story__meta">
          {verdict && <Verdict type={verdict.type} variant="tint" label={verdict.label} />}
          <span>
            {source && <>{source}, </>}
            {date ? <time dateTime={date}>{dateLabel ?? date}</time> : dateLabel}
          </span>
        </p>
        <Heading className="ui-story__title">
          <LinkTag href={href} className="ui-story__link">{title}</LinkTag>
        </Heading>
        {summary && variant === 'lead' && <p className="ui-story__summary">{summary}</p>}
      </div>
    </article>
  );
}
