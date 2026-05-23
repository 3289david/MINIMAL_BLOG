import Link from 'next/link';

interface SeriesPost {
  id: string;
  title: string;
  slug: string;
  seriesOrder: number | null;
}

interface SeriesNavProps {
  series: string;
  posts: SeriesPost[];
  currentSlug: string;
}

export default function SeriesNav({ series, posts, currentSlug }: SeriesNavProps) {
  return (
    <nav
      style={{
        background: 'var(--color-canvas-soft)',
        border: '1px solid var(--color-hairline)',
        borderRadius: 10,
        padding: '16px 20px',
        marginBottom: 32,
      }}
      aria-label={`Series: ${series}`}
    >
      <p
        style={{
          fontSize: 11,
          fontWeight: 400,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--color-ink-mute)',
          marginBottom: 10,
        }}
      >
        Series: {series}
      </p>

      <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {posts.map((post, i) => {
          const isCurrent = post.slug === currentSlug;
          return (
            <li key={post.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: isCurrent ? 'var(--color-primary)' : 'var(--color-hairline)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 10,
                  fontWeight: 400,
                  color: isCurrent ? '#fff' : 'var(--color-ink-mute)',
                  flexShrink: 0,
                  fontFeatureSettings: '"tnum"',
                }}
              >
                {i + 1}
              </span>

              {isCurrent ? (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 400,
                    color: 'var(--color-ink)',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {post.title || 'Untitled'}
                </span>
              ) : (
                <Link
                  href={`/${post.slug}`}
                  style={{
                    fontSize: 13,
                    fontWeight: 300,
                    color: 'var(--color-primary)',
                    letterSpacing: '-0.01em',
                    textDecoration: 'none',
                  }}
                >
                  {post.title || 'Untitled'}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
