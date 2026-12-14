/**
 * Chip — taupe chip for suggestions and filters.
 *   href:    renders a link
 *   pressed: makes it a toggle (aria-pressed); selected = ink fill
 *   dot:     verdict key (palsu | penjelasan | waspada | makluman) for a filter dot
 *   size:    sm · md (default) · lg — same heights as Button
 *   wrap:    long text wraps onto more lines (suggested questions); the chip grows taller
 */
export default function Chip({ href, pressed, dot, size = 'md', wrap = false, className = '', children, ...props }) {
  const cls = ['ui-chip', size !== 'md' && size !== 'default' && `ui-chip--${size}`, dot && `ui-chip--${dot}`, wrap && 'ui-chip--wrap', className]
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      {dot && <span className="ui-chip__dot" aria-hidden="true" />}
      {children}
    </>
  );
  if (href) {
    return (
      <a href={href} className={cls} {...props}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={cls} aria-pressed={pressed} {...props}>
      {content}
    </button>
  );
}

/** ChipRow — optional leading label ("Popular:") followed by chips. */
export function ChipRow({ label, className = '', children }) {
  return (
    <div className={`ui-chip-row ${className}`.trim()}>
      {label && <span className="ui-chip-row__label">{label}</span>}
      {children}
    </div>
  );
}
