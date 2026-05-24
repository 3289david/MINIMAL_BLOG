'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MobileBottomNav() {
  const pathname = usePathname();

  const isEditor = pathname.includes('/write') || pathname.includes('/drafts');
  if (isEditor) return null;

  const items = [
    { href: '/', label: 'Home', icon: HomeIcon },
    { href: '/posts', label: 'Posts', icon: PostsIcon },
    { href: '/write', label: 'Write', icon: WriteIcon, accent: true },
    { href: '/tags', label: 'Tags', icon: TagsIcon },
    { href: '/about', label: 'About', icon: AboutIcon },
  ];

  return (
    <nav
      className="mobile-bottom-nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'var(--color-canvas)',
        borderTop: '1px solid var(--color-hairline)',
        display: 'flex',
        alignItems: 'stretch',
        zIndex: 50,
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        boxShadow: '0 -1px 12px rgba(0,0,0,0.06)',
      }}
    >
      {items.map(({ href, label, icon: Icon, accent }) => {
        const active = pathname === href || (href !== '/' && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              padding: '8px 4px',
              textDecoration: 'none',
              color: accent
                ? 'var(--color-primary)'
                : active
                ? 'var(--color-primary)'
                : 'var(--color-ink-mute)',
              transition: 'color 0.15s ease',
              minHeight: 52,
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {accent ? (
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'var(--color-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(83,58,253,0.35)',
                marginTop: -8,
              }}>
                <Icon size={18} color="white" />
              </div>
            ) : (
              <Icon size={20} color={active ? 'var(--color-primary)' : 'var(--color-ink-mute)'} />
            )}
            <span style={{
              fontSize: 10,
              fontWeight: active ? 500 : 300,
              letterSpacing: '0.02em',
            }}>
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function HomeIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 12L12 3l9 9" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M5 10v9a1 1 0 0 0 1 1h4v-4h4v4h4a1 1 0 0 0 1-1v-9" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function PostsIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" stroke={color} strokeWidth="1.8"/>
      <path d="M8 9h8M8 13h5" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

function WriteIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20h9" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function TagsIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="7" cy="7" r="1.5" fill={color}/>
    </svg>
  );
}

function AboutIcon({ size = 20, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8"/>
      <path d="M12 8v.01M12 11v5" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
