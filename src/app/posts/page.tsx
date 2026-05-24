import { db } from '@/lib/db';
import { posts, users } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Posts',
  description: 'All published posts.',
};

export const revalidate = 60;

export default async function PostsPage() {
  let allPosts: {
    id: string; title: string; slug: string; excerpt: string | null;
    tags: string[]; readingTime: number; publishedAt: string | null;
    username: string; blogTitle: string | null;
  }[] = [];

  try {
    const rows = await db
      .select({
        id: posts.id,
        title: posts.title,
        slug: posts.slug,
        excerpt: posts.excerpt,
        tags: posts.tags,
        readingTime: posts.readingTime,
        publishedAt: posts.publishedAt,
        username: users.username,
        blogTitle: users.blogTitle,
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.status, 'published'))
      .orderBy(desc(posts.publishedAt))
      .limit(100);

    allPosts = rows.map(r => ({
      ...r,
      tags: parseTags(r.tags),
    }));
  } catch {
    // empty on error
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px 120px' }}>
      <h1 style={{
        fontSize: '1.75rem', fontWeight: 300, letterSpacing: '-0.03em',
        color: 'var(--color-ink)', marginBottom: 32,
      }}>
        Posts
      </h1>

      {allPosts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ fontSize: 20, fontWeight: 300, color: 'var(--color-ink-mute)', marginBottom: 24 }}>
            No posts yet.
          </p>
          <Link href="/write" className="btn-primary">Be the first to write</Link>
        </div>
      ) : (
        <div>
          {allPosts.map(post => (
            <article key={post.id} style={{ padding: '20px 0', borderBottom: '1px solid var(--color-hairline)' }}>
              <Link href={`/${post.username}/${post.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
                <h2 style={{ fontSize: 17, fontWeight: 300, letterSpacing: '-0.02em', color: 'var(--color-ink)', marginBottom: 6, lineHeight: 1.4 }}>
                  {post.title || 'Untitled'}
                </h2>
                {post.excerpt && (
                  <p style={{ fontSize: 13, color: 'var(--color-ink-mute)', lineHeight: 1.6, marginBottom: 10,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {post.excerpt}
                  </p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 12, color: 'var(--color-primary)', fontWeight: 400 }}>
                    /{post.username}
                  </span>
                  {post.publishedAt && (
                    <span style={{ fontSize: 12, color: 'var(--color-ink-mute)' }}>
                      {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  )}
                  {post.readingTime > 0 && (
                    <span style={{ fontSize: 12, color: 'var(--color-ink-mute)' }}>
                      {post.readingTime} min
                    </span>
                  )}
                  {post.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="tag-pill" style={{ fontSize: 10 }}>{tag}</span>
                  ))}
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
