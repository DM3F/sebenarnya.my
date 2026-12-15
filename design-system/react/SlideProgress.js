'use client';

import { IconButton } from './Button';
import { PauseFilled, PlayFilled } from './Icon';

/**
 * SlideProgress — the control under an auto-advancing slider (hero carousel, WSIS band): one
 * segment per slide. Past segments are full, the current one fills in ink over `duration`, the
 * rest are empty. A segment is a button that jumps to its slide.
 *   count · index · onSelect(i) · labels: accessible name per slide ("Slaid 2: …")
 *   duration (ms, default 6000) · playing: the fill runs · onEnd: the current fill finished → go next
 *   onTogglePlay: shows the pause / play button (needed whenever slides move on their own, WCAG 2.2.2)
 *   paused: the fill holds where it is (hover, focus, the pause button) · restartKey: change it to
 *     start the current fill again on the same slide
 *   tone: default (on the page) · inverse (over a photo: white track)
 *   variant: floating (default, pill segments apart) · edge (glued to a media edge, no gap: one growing line)
 *   manual: the page drives the current fill itself by writing --slide-p (0–1) on the root (pass
 *     `ref`), e.g. a gliding row of cards; nothing is timed here
 * The fill is a CSS animation on `scale` (compositor only). With reduced motion pass playing={false}:
 * the current segment shows full and nothing moves.
 */
export default function SlideProgress({
  count, index, onSelect, labels = [], duration = 6000, playing = true, paused = false, restartKey, onEnd,
  onTogglePlay, tone = 'default', variant = 'floating', label = 'Pilih slaid', className = '', manual = false, ref,
}) {
  return (
    <div
      className={`ui-slide-progress ui-slide-progress--${tone}${variant === 'edge' ? ' ui-slide-progress--edge' : ''} ${className}`.trim()}
      ref={ref}
      data-play={manual ? 'manual' : !playing ? 'off' : paused ? 'paused' : 'on'}
      style={{ '--slide-ms': `${duration}ms` }}
    >
      {onTogglePlay && (
        <IconButton
          variant={tone === 'inverse' ? 'media' : 'secondary'}
          size="icon-sm"
          className="ui-slide-progress__toggle"
          icon={playing ? PauseFilled : PlayFilled}
          label={playing ? 'Jeda slaid' : 'Mainkan slaid'}
          onClick={onTogglePlay}
        />
      )}
      <ol className="ui-slide-progress__list" aria-label={label}>
        {Array.from({ length: count }, (_, i) => (
          <li key={i === index && restartKey !== undefined ? `${i}-${restartKey}` : i}>
            <button
              type="button"
              className="ui-slide-progress__segment"
              aria-label={labels[i] ?? `Slaid ${i + 1} daripada ${count}`}
              aria-current={i === index || undefined}
              data-past={i < index || undefined}
              onClick={() => onSelect?.(i)}
              onAnimationEnd={i === index ? onEnd : undefined}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}
