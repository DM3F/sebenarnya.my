'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * usePopover — the open/close behaviour every pop-up list shares (ActionMenu, DropdownMenu,
 * LanguageMenu; Kongsi moves onto it when its new design lands). It closes on Escape (focus returns to the trigger),
 * on a pointer press outside, and when focus leaves the root.
 *   const { open, setOpen, toggle, rootRef, triggerRef, rootProps } = usePopover();
 *   <div ref={rootRef} {...rootProps}> <button ref={triggerRef} onClick={toggle}> … </div>
 */
export default function usePopover({ onClose } = {}) {
  const [open, setOpenState] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const setOpen = useCallback((next) => {
    setOpenState((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      if (prev && !value) closeRef.current?.();
      return value;
    });
  }, []);
  const toggle = useCallback(() => setOpen((o) => !o), [setOpen]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen]);

  const rootProps = {
    onBlur: (e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false),
  };

  return { open, setOpen, toggle, rootRef, triggerRef, rootProps };
}
