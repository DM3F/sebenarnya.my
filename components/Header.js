'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { ChevronDown, X } from 'lucide-react';
import { Button, DropdownMenu, Icon, IconButton, LanguageMenu, NavLink } from '@sebenarnya/design-system';
import { claimLink, menuClaimLead, menuSocialTitle, navLinks, socialLinks } from '@/data/content';
import { withBase } from '@/lib/basePath';

const languages = [
  { value: 'BM', label: 'Bahasa Melayu', lang: 'ms' },
  { value: 'EN', label: 'English', lang: 'en' },
];

const trim = (path) => (path.length > 1 ? path.replace(/\/$/, '') : path);
const isCurrent = (pathname, href) =>
  href === '/' ? trim(pathname) === '/' : trim(pathname).startsWith(trim(href));

export default function Header() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState('BM'); // UI state only; content is not translated yet

  // Close the compact menu if the window grows back to desktop size
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1101px)');
    const close = (e) => e.matches && setOpen(false);
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  // Close the compact menu after navigating
  useEffect(() => setOpen(false), [pathname]);

  // The compact menu covers the page: keep the page behind it from scrolling, focus its close
  // button, close on Escape
  const closeRef = useRef(null);
  const toggleRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    root.dataset.menuOpen = ''; // global.css hides the floating Tanya AIFA button meanwhile
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = '';
      delete root.dataset.menuOpen;
      window.removeEventListener('keydown', onKey);
      toggleRef.current?.focus({ preventScroll: true }); // back to the button that opened it
    };
  }, [open]);

  // Sub-links of a group in the compact menu (e.g. Tentang Kami): shown while its section is current
  const [expanded, setExpanded] = useState({});

  // Publish the header's height (the compact menu panel starts under it)
  const headerRef = useRef(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty('--header-height', `${el.offsetHeight}px`);
    // Set it now too: PageTransition's anchor jump runs before the observer's first callback
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Soft shadow once the page leaves the very top (styled in global.css)
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 0); // React skips the render when the value is unchanged
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className="header" ref={headerRef} data-scrolled={scrolled || undefined}>
      <div className="header-inner">
        <div className="brand">
          <Logo />
        </div>

        {/* Desktop nav (>1100px): links + "Tentang Kami" dropdown */}
        <nav className="nav-desktop" aria-label="Utama">
          <ul>
            {navLinks.map((link) => (
              <li key={link.label}>
                {link.children ? (
                  <DropdownMenu
                    label={link.label}
                    href={withBase(link.href)}
                    current={isCurrent(pathname, link.href) ? 'page' : false}
                    items={link.children.map((c) => ({
                      label: c.label,
                      href: withBase(c.href),
                      current: isCurrent(pathname, c.href),
                    }))}
                  />
                ) : (
                  <NavLink href={withBase(link.href)} current={isCurrent(pathname, link.href)}>
                    {link.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          {/* Language selector: visual only for now, no translation wired up */}
          <LanguageMenu label="Bahasa" items={languages} value={lang} onChange={setLang} />
          <Button href={withBase(claimLink.href)} variant="filled" className="header-claim">
            {claimLink.label}
          </Button>
          <button
            type="button"
            ref={toggleRef}
            className={open ? 'menu-toggle open' : 'menu-toggle'}
            aria-label="Menu"
            aria-controls="site-menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <span>
              <span className="bar" />
              <span className="bar" />
              <span className="bar" />
            </span>
          </button>
        </div>

        {/* Compact menu (<=1100px): a panel that grows out of the top-right corner over a scrim, its
            links rising in one after another. A group's label links to its page; the chevron beside
            it shows or hides its sub-links. */}
        <div className="menu-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
        {/* Any link in the compact menu closes it: the claim link opens the form without navigating,
            and same-page links (#logo) don't change the path */}
        <nav
          id="site-menu"
          className={open ? 'menu-panel open' : 'menu-panel'}
          aria-label="Utama"
          onClick={(e) => e.target.closest('a') && setOpen(false)}
        >
          <div className="menu-panel__top">
            <IconButton ref={closeRef} variant="quiet" icon={X} label="Tutup menu" onClick={() => setOpen(false)} />
          </div>
          <ul className="menu-links">
            {navLinks.map((link, i) => {
              const here = isCurrent(pathname, link.href);
              if (!link.children) {
                return (
                  <li key={link.href} className="menu-reveal" style={{ '--d': i }}>
                    <NavLink href={withBase(link.href)} current={here}>
                      {link.label}
                    </NavLink>
                  </li>
                );
              }
              const shown = expanded[link.label] ?? here;
              const subId = `menu-sub-${link.label.toLowerCase().replace(/\s+/g, '-')}`;
              return (
                <li key={link.href} className="menu-group menu-reveal" style={{ '--d': i }}>
                  <div className="menu-group-row">
                    <NavLink href={withBase(link.href)} current={here && trim(pathname) === trim(link.href)}>
                      {link.label}
                    </NavLink>
                    <button
                      type="button"
                      className="menu-group-toggle"
                      aria-label={`Pautan ${link.label}`}
                      aria-expanded={shown}
                      aria-controls={subId}
                      onClick={() => setExpanded((x) => ({ ...x, [link.label]: !shown }))}
                    >
                      <Icon icon={ChevronDown} />
                    </button>
                  </div>
                  <ul id={subId} hidden={!shown}>
                    {link.children.map((c) => (
                      <li key={c.href}>
                        <NavLink href={withBase(c.href)}>{c.label}</NavLink>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>

          <div className="menu-claim menu-reveal" style={{ '--d': navLinks.length }}>
            <p>
              {menuClaimLead.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <Button href={withBase(claimLink.href)} variant="filled">
              {claimLink.label}
            </Button>
          </div>

          <div className="menu-social menu-reveal" style={{ '--d': navLinks.length + 1 }}>
            <p className="menu-social__title">{menuSocialTitle}</p>
            <ul>
              {socialLinks.map((s) => (
                <li key={s.id}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
}
