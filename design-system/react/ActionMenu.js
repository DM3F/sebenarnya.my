'use client';

import { useId, useRef } from 'react';
import { Check } from 'lucide-react';
import Button from './Button';
import Icon from './Icon';
import usePopover from './usePopover';

/**
 * ActionMenu — a button that opens a short list of actions (Kongsi: WhatsApp, Facebook, X,
 * Salin pautan). DropdownMenu is for navigation links; this is for doing something.
 *   label · icon (Lucide) · variant / size: the trigger Button's (outline default) · iconOnly
 *   items: [{ label, icon?, href?, onSelect?, keepOpen?, done? }]
 *     href      → a link (opens in a new tab when `external`)
 *     onSelect  → a button; the menu closes after it unless `keepOpen`
 *     done      → a short confirmation that replaces the label with a check (e.g. "Pautan disalin")
 *   align: start · end (default)
 * Keyboard (WAI-ARIA menu button): Enter / Space / ↓ open on the first item, ↑ on the last;
 * ↑ ↓ Home End move; Escape closes and returns focus; Tab closes.
 */
export default function ActionMenu({
  label, icon, items, variant = 'outline', size, iconOnly = false, align = 'end', className = '',
}) {
  const { open, setOpen, rootRef, triggerRef, rootProps } = usePopover();
  const menuId = useId();
  const listRef = useRef(null);

  const focusItem = (which) => {
    const els = [...(listRef.current?.querySelectorAll('[role="menuitem"]') ?? [])];
    if (!els.length) return;
    const at = els.indexOf(document.activeElement);
    const i = which === 'first' ? 0 : which === 'last' ? els.length - 1
      : which === 'next' ? (at + 1) % els.length : (at - 1 + els.length) % els.length;
    els[i].focus();
  };
  const openAt = (which) => {
    setOpen(true);
    requestAnimationFrame(() => focusItem(which));
  };

  const onTriggerKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); openAt('first'); }
    if (e.key === 'ArrowUp') { e.preventDefault(); openAt('last'); }
  };
  const onMenuKey = (e) => {
    const move = { ArrowDown: 'next', ArrowUp: 'prev', Home: 'first', End: 'last' }[e.key];
    if (move) { e.preventDefault(); focusItem(move); }
    if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div ref={rootRef} className={`ui-dropdown ui-dropdown--${align} ui-action-menu ${className}`.trim()} {...rootProps}>
      <Button
        ref={triggerRef}
        variant={variant}
        size={size ?? (iconOnly ? 'icon' : undefined)}
        icon={icon}
        aria-label={iconOnly ? label : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={(e) => (e.detail === 0 ? openAt('first') : setOpen((o) => !o))}
        onKeyDown={onTriggerKey}
      >
        {iconOnly ? null : label}
      </Button>
      <ul ref={listRef} id={menuId} role="menu" aria-label={label} className="ui-menu ui-dropdown__menu" hidden={!open} onKeyDown={onMenuKey}>
        {items.map((item) => {
          const body = (
            <>
              <span className="ui-action-menu__label">
                {item.icon && <Icon icon={item.icon} />}
                {item.done ?? item.label}
              </span>
              {item.done && <Icon icon={Check} className="ui-action-menu__done" />}
            </>
          );
          return (
            <li key={item.label} role="none">
              {item.href ? (
                <a
                  role="menuitem"
                  tabIndex={-1}
                  className="ui-dropdown__item"
                  href={item.href}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  onClick={() => setOpen(false)}
                >
                  {body}
                </a>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  className="ui-dropdown__item"
                  onClick={() => { item.onSelect?.(); if (!item.keepOpen) setOpen(false); }}
                >
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <span className="ui-sr-only" role="status">{items.find((i) => i.done)?.done ?? ''}</span>
    </div>
  );
}
