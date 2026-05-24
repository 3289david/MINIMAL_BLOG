import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tags',
  description: 'Browse posts by tag.',
};

export const revalidate = 60;

export default async function TagsPage() {
  const rows = await db
    .select({ tags: posts.tags })
    .from(posts)
    .where(eq(posts.status, 'published'));

  const map = new Map<string, number>();
  for (const row of rows) {
    for (const tag of parseTags(row.tags)) {
      map.set(tag, (map.get(tag) || 0) + 1);
    }
  }

  const tags = Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return (
    <>
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px 64px' }}>
      <h1
        style={{
          fontSize: '1.75rem',
          fontWeight: 300,
          letterSpacing: '-0.03em',
          color: 'var(--color-ink)',
          marginBottom: 32,
        }}
      >
        Tags
      </h1>

      {tags.length === 0 ? (
        <p style={{ color: 'var(--color-ink-mute)', fontSize: 15 }}>No tags yet.</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {tags.map(({ name, count }) => (
            <Link
              key={name}
              href={`/tags/${encodeURIComponent(name)}`}
              className="tag-card-link"
            >
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 300,
                  color: 'var(--color-ink)',
                  letterSpacing: '-0.01em',
                }}
              >
                {name}
              </span>
              <span
                style={{
                  fontSize: 12,
                  color: 'var(--color-ink-mute)',
                  fontFeatureSettings: '"tnum"',
                  background: 'var(--color-canvas-soft)',
                  borderRadius: 9999,
                  padding: '1px 7px',
                }}
              >
                {count}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>

    <style>{`
      .tag-card-link {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 9999px;
        border: 1px solid var(--color-hairline);
        background: var(--color-canvas);
        text-decoration: none;
        transition: border-color 0.12s ease, box-shadow 0.12s ease;
        box-shadow: var(--shadow-1);
      }
      .tag-card-link:hover {
        border-color: var(--color-primary-subdued);
        box-shadow: var(--shadow-2);
      }
    `}</style>
    </>
  );
}
