'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Calendar, X } from 'lucide-react';
import { Button, Icon, IconButton } from '@sebenarnya/design-system';
import { socialLinks, stories } from '@/data/content';
import { img, imgUrl } from '@/lib/img';

const platforms = Object.fromEntries(socialLinks.map((p) => [p.id, p]));

/**
 * usePeek — the "sneak peek" pop-up for a platform's latest post: badge, date, title, summary,
 * the video (local clip or the platform's own embed) and a link out. `open(i, event)` shows
 * stories[i]; render `dialog` once. Native <dialog>: dark backdrop, Escape and backdrop click
 * close it, focus goes back to whatever opened it. Embeds mount only while open, so nothing
 * third-party loads until asked for.
 */
export function usePeek() {
  const [active, setActive] = useState(null); // index into stories, or null
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  const story = active === null ? null : stories[active];
  const social = story ? platforms[story.platform] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (story && !dialog.open) { dialog.showModal(); dialog.focus(); } // focus the dialog, not the close button (no ring on open)
    if (!story && dialog.open) dialog.close();
  }, [story]);

  // Native close (Escape, close button, backdrop) → clear state and restore focus
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      setActive(null);
      triggerRef.current?.focus();
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, []);

  const open = (i, e) => {
    triggerRef.current = e.currentTarget;
    setActive(i);
  };

  const dialog = (
      <dialog
        tabIndex={-1}
        ref={dialogRef}
        className={`ui-modal peek-modal${social ? ` peek-modal--${social.id}` : ''}`}
        aria-labelledby="peek-title"
        onClick={(e) => e.target === e.currentTarget && dialogRef.current.close()}
      >
        {story && (
          <div className="peek-modal__inner">
            <div className="peek-modal__body">
              <div className="peek-modal__meta">
                <span className="peek-modal__badge">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={social.icon} /></svg>
                  {social.label}
                </span>
                {story.date && (
                  <span className="peek-modal__date">
                    <Icon icon={Calendar} size="sm" />
                    {story.date}
                  </span>
                )}
              </div>
              <h2 className="peek-modal__title" id="peek-title">{story.title}</h2>
              <p className="peek-modal__summary">{story.summary}</p>
              <Button
                href={story.href}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                iconEnd={ArrowUpRight}
                className="peek-modal__open"
              >
                Buka di {social.label}
              </Button>
            </div>

            <div className={`peek-modal__media${story.embed && !story.video ? ' peek-modal__media--embed' : ''}`}>
              {story.video ? (
                <video src={story.video} poster={imgUrl(story.image, 800)} controls playsInline autoPlay muted preload="metadata">
                  <track kind="captions" />
                </video>
              ) : story.embed ? (
                <iframe
                  src={story.embed}
                  title={`${social.label}: ${story.title}`}
                  loading="lazy"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <img {...img(story.image, '(max-width: 600px) 100vw, 420px')} alt={story.alt} />
              )}
            </div>

            <IconButton
              icon={X}
              label="Tutup pratonton"
              variant="secondary"
              className="peek-modal__close"
              onClick={() => dialogRef.current.close()}
            />
          </div>
        )}
      </dialog>
  );

  return { open, dialog };
}
