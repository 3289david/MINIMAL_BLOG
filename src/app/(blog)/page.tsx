import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';
import PostCard from '@/components/blog/PostCard';
import Link from 'next/link';
import type { PostSummary } from '@/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Minimal Blog',
  description: 'Text-focused writing. No distractions.',
};

export const revalidate = 60;

async function getPosts(): Promise<PostSummary[]> {
  try {
    const rows = await db
      .select()
      .from(posts)
      .where(eq(posts.status, 'published'))
      .orderBy(desc(posts.publishedAt))
      .limit(30);

    return rows.map(r => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt,
      type: r.type,
      tags: parseTags(r.tags),
      series: r.series,
      seriesOrder: r.seriesOrder,
      views: r.views,
      readingTime: r.readingTime,
      publishedAt: r.publishedAt,
      createdAt: r.createdAt,
    }));
  } catch {
    return [];
  }
}

async function getTopTags(): Promise<{ name: string; count: number }[]> {
  try {
    const rows = await db
      .select({ tags: posts.tags })
      .from(posts)
      .where(eq(posts.status, 'published'));

    const map = new Map<string, number>();
    for (const row of rows) {
      for (const t of parseTags(row.tags)) {
        map.set(t, (map.get(t) || 0) + 1);
      }
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [allPosts, topTags] = await Promise.all([getPosts(), getTopTags()]);
  const regularPosts = allPosts.filter(p => p.type === 'post');
  const notes = allPosts.filter(p => p.type === 'note');

  return (
    <div
      style={{
        maxWidth: 720,
        margin: '0 auto',
        padding: '48px 24px 64px',
      }}
    >
      {/* Tags */}
      {topTags.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {topTags.map(tag => (
              <Link
                key={tag.name}
                href={`/tags/${encodeURIComponent(tag.name)}`}
                className="tag-pill"
              >
                {tag.name}
                <span
                  style={{
                    marginLeft: 4,
                    opacity: 0.6,
                    fontFeatureSettings: '"tnum"',
                  }}
                >
                  {tag.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Posts */}
      {regularPosts.length > 0 && (
        <section style={{ marginBottom: notes.length > 0 ? 56 : 0 }}>
          <div>
            {regularPosts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Notes section */}
      {notes.length > 0 && (
        <section>
          <h2
            style={{
              fontSize: 11,
              fontWeight: 400,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--color-ink-mute)',
              marginBottom: 0,
            }}
          >
            Notes
          </h2>

          <div>
            {notes.map(post => (
              <PostCard key={post.id} post={post} compact />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {allPosts.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '80px 0',
          }}
        >
          <p
            style={{
              fontSize: 32,
              fontWeight: 300,
              letterSpacing: '-0.04em',
              color: 'var(--color-ink)',
              marginBottom: 16,
            }}
          >
            Nothing here yet.
          </p>
          <p
            style={{
              fontSize: 15,
              color: 'var(--color-ink-mute)',
              marginBottom: 32,
            }}
          >
            Start by writing your first post.
          </p>
          <Link href="/write" className="btn-primary">
            Write something
          </Link>
        </div>
      )}
    </div>
  );
}
