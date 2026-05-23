import Link from 'next/link';

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--color-hairline)',
        padding: '32px 24px',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: 720,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontSize: 13,
            color: 'var(--color-ink-mute)',
            letterSpacing: '-0.01em',
          }}
        >
          Minimal Blog
        </span>

        <nav style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          {[
            { href: '/',       label: 'Posts'  },
            { href: '/tags',   label: 'Tags'   },
            { href: '/about',  label: 'About'  },
            { href: '/write',  label: 'Write'  },
          ].map(({ href, label }) => (
            <Link key={href} href={href} className="footer-link">
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <style>{`
        .footer-link {
          font-size: 13px;
          color: var(--color-ink-mute);
          text-decoration: none;
          letter-spacing: -0.01em;
          transition: color 0.12s ease;
        }
        .footer-link:hover { color: var(--color-ink); }
      `}</style>
    </footer>
  );
}
