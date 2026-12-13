'use client';

import { Pause, Play } from 'lucide-react';
import { IconButton } from './Button';

/**
 * SlideProgress — the control under an auto-advancing slider (hero carousel, WSIS band): one
 * segment per slide. Past segments are full, the current one fills in ink over `duration`, the
 * rest are empty. A segment is a button that jumps to its slide.
 *   count · index · onSelect(i) · labels: accessible name per slide ("Slaid 2: …")
 *   duration (ms, default 6000) · playing: the fill runs · onEnd: the current fill finished → go next
 *   onTogglePlay: shows the pause / play button (needed whenever slides move on their own, WCAG 2.2.2)
 *   tone: default (on the page) · inverse (over a photo: white track)
 * The fill is a CSS animation on `scale` (compositor only). With reduced motion pass playing={false}:
 * the current segment shows full and nothing moves.
 */
export default function SlideProgress({
  count, index, onSelect, labels = [], duration = 6000, playing = true, onEnd, onTogglePlay,
  tone = 'default', label = 'Pilih slaid', className = '',
}) {
  return (
    <div
      className={`ui-slide-progress ui-slide-progress--${tone} ${className}`.trim()}
      data-play={playing ? 'on' : 'off'}
      style={{ '--slide-ms': `${duration}ms` }}
    >
      {onTogglePlay && (
        <IconButton
          variant={tone === 'inverse' ? 'media' : 'secondary'}
          size="icon-sm"
          className="ui-slide-progress__toggle"
          icon={playing ? Pause : Play}
          label={playing ? 'Jeda slaid' : 'Mainkan slaid'}
          onClick={onTogglePlay}
        />
      )}
      <ol className="ui-slide-progress__list" aria-label={label}>
        {Array.from({ length: count }, (_, i) => (
          <li key={i}>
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
