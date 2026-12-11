'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Icon from './Icon';

/**
 * DropdownMenu — nav-style disclosure: a nav-link trigger with a chevron that opens
 * a list of links. `items` [{ label, href, current? }]; `current` marks the
 * trigger as the active section. With a mouse it opens on hover and closes a beat after the
 * pointer leaves (so the gap down to the menu can be crossed); click, Enter and Space open it
 * too. Closes on Escape, outside click and blur.
 * With `href` the trigger is itself a link to the section's page: a click goes there, and the
 * menu opens on mouse hover or when the link gets keyboard focus (Tab then walks into it).
 * Renders plain <a> links (no framework dependency).
 */
export default function DropdownMenu({ label, items, href, current = false, align = 'start', className = '' }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();
  const hovering = useRef(false); // opened by a mouse hover: a click then keeps it open
  const leaveTimer = useRef(0);

  const enter = (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(leaveTimer.current);
    hovering.current = true;
    setOpen(true);
  };
  const leave = (e) => {
    if (e.pointerType !== 'mouse') return;
    hovering.current = false;
    leaveTimer.current = setTimeout(() => setOpen(false), 150); // grace to reach the menu
  };
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`ui-dropdown ui-dropdown--${align} ${className}`.trim()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onPointerEnter={enter}
      onPointerLeave={leave}
    >
      {href ? (
        <a
          ref={triggerRef}
          href={href}
          className="ui-navlink ui-dropdown__trigger"
          aria-expanded={open}
          aria-controls={menuId}
          aria-current={current === 'page' ? 'page' : undefined}
          data-current={current ? '' : undefined}
          onFocus={(e) => e.currentTarget.matches(':focus-visible') && setOpen(true)}
        >
          {label}
          <Icon icon={ChevronDown} className="ui-dropdown__chevron" />
        </a>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          className="ui-navlink ui-dropdown__trigger"
          aria-expanded={open}
          aria-controls={menuId}
          data-current={current ? '' : undefined}
          onClick={() => setOpen((o) => (hovering.current ? true : !o))}
        >
          {label}
          <Icon icon={ChevronDown} className="ui-dropdown__chevron" />
        </button>
      )}
      <ul id={menuId} className="ui-menu ui-dropdown__menu" hidden={!open}>
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href} className="ui-dropdown__item" aria-current={item.current ? 'page' : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
