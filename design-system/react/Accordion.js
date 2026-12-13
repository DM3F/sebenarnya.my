'use client';

import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import Icon from './Icon';

/**
 * Accordion — sections opened by their heading (WAI-ARIA accordion): process stages, roles,
 * FAQ, a mobile menu group. A hairline separates items; the open item's line turns ink.
 *   items: [{ title, content, id? }]   content: text or nodes
 *   type: single (default, one open at a time) · multiple
 *   value / onValueChange: controlled (index, or an array for `multiple`; -1 / [] = all closed)
 *   defaultValue: uncontrolled start (0 = first open; default)
 *   size: md (default, label size) · lg (title size, a page's main steps)
 *   headingLevel: 3 (default) — follow the page outline
 *   openOnHover: also opens on mouse hover (fine pointers only), for short lists beside a figure
 * The plus turns a quarter into a minus as the panel grows (grid rows 0fr → 1fr, no measuring);
 * closed panels are inert, so Tab skips their links. Reduced motion: no turn, no slide.
 */
export default function Accordion({
  items, type = 'single', value, onValueChange, defaultValue = 0, size = 'md', headingLevel = 3,
  openOnHover = false, className = '',
}) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const isOpen = (i) => (Array.isArray(current) ? current.includes(i) : current === i);
  const set = (next) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const toggle = (i) => {
    if (type === 'multiple') {
      const list = Array.isArray(current) ? current : [current].filter((n) => n >= 0);
      set(list.includes(i) ? list.filter((n) => n !== i) : [...list, i]);
    } else {
      set(isOpen(i) ? -1 : i);
    }
  };
  const hover = (e, i) => {
    if (!openOnHover || e.pointerType !== 'mouse' || isOpen(i)) return;
    set(type === 'multiple' ? [i] : i);
  };
  const Heading = `h${headingLevel}`;

  return (
    <ul className={`ui-accordion ui-accordion--${size} ${className}`.trim()}>
      {items.map((item, i) => {
        const open = isOpen(i);
        const id = `${uid}-${item.id ?? i}`;
        return (
          <li key={item.id ?? i} className="ui-accordion__item" data-open={open || undefined} onPointerEnter={(e) => hover(e, i)}>
            <Heading className="ui-accordion__heading">
              <button
                type="button"
                className="ui-accordion__trigger"
                id={`${id}-trigger`}
                aria-expanded={open}
                aria-controls={`${id}-panel`}
                onClick={() => toggle(i)}
              >
                <span className="ui-accordion__title">{item.title}</span>
                <Icon icon={Plus} className="ui-accordion__icon" />
              </button>
            </Heading>
            <div
              className="ui-accordion__panel"
              id={`${id}-panel`}
              role="region"
              aria-labelledby={`${id}-trigger`}
              inert={!open || undefined}
            >
              <div className="ui-accordion__inner">
                <div className="ui-accordion__content">
                  {typeof item.content === 'string' ? <p>{item.content}</p> : item.content}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
