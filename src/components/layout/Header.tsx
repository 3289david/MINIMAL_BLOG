'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import SearchModal from '@/components/blog/SearchModal';

export default function Header() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Keyboard shortcut: Cmd+K / Ctrl+K for search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const isEditor = pathname.includes('/write') || pathname.includes('/drafts');
  if (isEditor) return null;

  const navLinks = [
    { href: '/posts', label: 'Posts' },
    { href: '/tags', label: 'Tags' },
    { href: '/about', label: 'About' },
  ];

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'var(--color-canvas)',
          borderBottom: scrolled ? '1px solid var(--color-hairline)' : '1px solid transparent',
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          boxShadow: scrolled ? 'var(--shadow-1)' : 'none',
        }}
      >
        <div
          style={{
            maxWidth: 720,
            margin: '0 auto',
            padding: '0 20px',
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          {/* Logo / Brand */}
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            <LogoIcon />
            <span style={{
              fontSize: 15,
              fontWeight: 500,
              color: 'var(--color-ink)',
              letterSpacing: '-0.03em',
            }}>
              Inklet
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 2 }} className="desktop-nav">
            <button
              className="btn-ghost"
              onClick={() => setSearchOpen(true)}
              aria-label="Search (Cmd+K)"
              style={{ padding: '6px 10px', minHeight: 36 }}
            >
              <SearchIcon />
              <span style={{ fontSize: 11, color: 'var(--color-ink-mute)' }}>⌘K</span>
            </button>

            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="btn-ghost"
                style={{
                  padding: '6px 10px',
                  minHeight: 36,
                  fontSize: 14,
                  color: pathname === href ? 'var(--color-primary)' : 'var(--color-ink-mute)',
                  fontWeight: pathname === href ? 400 : 300,
                }}
              >
                {label}
              </Link>
            ))}

            <Link
              href="/write"
              className="btn-primary"
              style={{ padding: '6px 14px', minHeight: 36, marginLeft: 6 }}
            >
              <PenIcon />
              Write
            </Link>
          </nav>

          {/* Mobile: Search + Write + Hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} className="mobile-nav">
            <button
              className="btn-ghost"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              style={{ padding: '6px 8px', minHeight: 36 }}
            >
              <SearchIcon />
            </button>
            <Link href="/write" className="btn-primary" style={{ padding: '6px 12px', minHeight: 36, fontSize: 13 }}>
              <PenIcon />
              Write
            </Link>
            <button
              className="btn-ghost"
              onClick={() => setMenuOpen(m => !m)}
              aria-label="Menu"
              style={{ padding: '6px 8px', minHeight: 36 }}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {menuOpen && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'var(--color-canvas)',
            borderBottom: '1px solid var(--color-hairline)',
            boxShadow: 'var(--shadow-2)',
            zIndex: 50,
            padding: '8px 0 16px',
          }}>
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '12px 24px',
                  fontSize: 16,
                  color: pathname === href ? 'var(--color-primary)' : 'var(--color-ink)',
                  textDecoration: 'none',
                  fontWeight: 300,
                  borderLeft: pathname === href ? '2px solid var(--color-primary)' : '2px solid transparent',
                }}
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function LogoIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="var(--color-primary)" />
      <path d="M7 8h10M7 12h7M7 16h5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M10 6.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM9.5 10.207l3.146 3.147a.5.5 0 0 0 .708-.708L10.207 9.5A4.5 4.5 0 1 0 9.5 10.207Z"
        fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
    </svg>
  );
}

function PenIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M11.854.146a.5.5 0 0 0-.707 0l-1.5 1.5a.5.5 0 0 0 0 .708l3 3a.5.5 0 0 0 .707 0l1.5-1.5a.5.5 0 0 0 0-.707l-3-3ZM9.793 2.5 2.854 9.439A1.5 1.5 0 0 0 2.5 10.5v2a.5.5 0 0 0 .5.5h2a1.5 1.5 0 0 0 1.06-.44l6.94-6.938L9.793 2.5Z"
        fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M1.5 3h12M1.5 7.5h12M1.5 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M11.782 4.032a.575.575 0 1 0-.813-.814L7.5 6.687 4.032 3.218a.575.575 0 0 0-.814.814L6.687 7.5l-3.469 3.468a.575.575 0 0 0 .814.814L7.5 8.313l3.469 3.469a.575.575 0 0 0 .813-.814L8.313 7.5l3.469-3.468Z"
        fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
    </svg>
  );
}
