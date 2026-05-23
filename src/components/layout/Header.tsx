'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import SearchModal from '@/components/blog/SearchModal';

export default function Header() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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

  const isAdmin = pathname.startsWith('/write') || pathname.startsWith('/drafts');
  if (isAdmin) return null;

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
            padding: '0 24px',
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{
              fontSize: 15,
              fontWeight: 400,
              color: 'var(--color-ink)',
              letterSpacing: '-0.02em',
              textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            Minimal Blog
          </Link>

          {/* Nav */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {/* Search button */}
            <button
              className="btn-ghost"
              onClick={() => setSearchOpen(true)}
              aria-label="Search (Cmd+K)"
              style={{ padding: '6px 10px', minHeight: 36 }}
            >
              <SearchIcon />
              <span style={{ fontSize: 12, color: 'var(--color-ink-mute)', letterSpacing: '0.01em' }}>
                K
              </span>
            </button>

            <Link
              href="/tags"
              className="btn-ghost"
              style={{ padding: '6px 10px', minHeight: 36, fontSize: 14, color: 'var(--color-ink-mute)' }}
            >
              Tags
            </Link>

            <Link
              href="/about"
              className="btn-ghost"
              style={{ padding: '6px 10px', minHeight: 36, fontSize: 14, color: 'var(--color-ink-mute)' }}
            >
              About
            </Link>

            <Link
              href="/write"
              className="btn-primary"
              style={{ padding: '6px 14px', minHeight: 36, marginLeft: 4 }}
            >
              <PenIcon />
              Write
            </Link>
          </nav>
        </div>
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path
        d="M10 6.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM9.5 10.207l3.146 3.147a.5.5 0 0 0 .708-.708L10.207 9.5A4.5 4.5 0 1 0 9.5 10.207Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}

function PenIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path
        d="M11.854.146a.5.5 0 0 0-.707 0l-1.5 1.5a.5.5 0 0 0 0 .708l3 3a.5.5 0 0 0 .707 0l1.5-1.5a.5.5 0 0 0 0-.707l-3-3ZM9.793 2.5 2.854 9.439A1.5 1.5 0 0 0 2.5 10.5v2a.5.5 0 0 0 .5.5h2a1.5 1.5 0 0 0 1.06-.44l6.94-6.938L9.793 2.5Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}
