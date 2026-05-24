import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { users, posts } from '@/lib/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';
import PostCard from '@/components/blog/PostCard';
import Link from 'next/link';
import type { PostSummary } from '@/types';
import type { Metadata } from 'next';

interface Props { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const rows = await db.select().from(users).where(eq(users.username, username)).limit(1);
  if (!rows[0]) return { title: 'Not Found' };
  const u = rows[0];
  return {
    title: u.blogTitle || `${username}'s blog`,
    description: u.bio || `Read ${username}'s blog on Minimal Blog`,
  };
}

export const dynamic = 'force-dynamic';

export default async function UserBlogPage({ params }: Props) {
  const { username } = await params;

  const ownerRows = await db.select().from(users).where(eq(users.username, username)).limit(1);
  if (!ownerRows[0]) notFound();
  const owner = ownerRows[0];

  const rows = await db.select().from(posts)
    .where(and(eq(posts.userId, owner.id), eq(posts.status, 'published')))
    .orderBy(desc(posts.publishedAt))
    .limit(50);

  const allPosts: PostSummary[] = rows.map(r => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    excerpt: r.excerpt,
    type: r.type as 'post' | 'note',
    tags: parseTags(r.tags),
    series: r.series,
    seriesOrder: r.seriesOrder,
    views: r.views,
    readingTime: r.readingTime,
    publishedAt: r.publishedAt,
    createdAt: r.createdAt,
  }));

  const regularPosts = allPosts.filter(p => p.type === 'post');
  const notes = allPosts.filter(p => p.type === 'note');

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px 64px' }}>
      {owner.bio && (
        <p style={{ fontSize: 15, color: 'var(--color-ink-mute)', marginBottom: 40, lineHeight: 1.6 }}>
          {owner.bio}
        </p>
      )}

      {regularPosts.length > 0 && (
        <section style={{ marginBottom: notes.length > 0 ? 56 : 0 }}>
          {regularPosts.map(post => (
            <PostCard key={post.id} post={post} username={username} />
          ))}
        </section>
      )}

      {notes.length > 0 && (
        <section>
          <h2 style={{ fontSize: 11, fontWeight: 400, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-ink-mute)', marginBottom: 0 }}>
            Notes
          </h2>
          {notes.map(post => (
            <PostCard key={post.id} post={post} username={username} compact />
          ))}
        </section>
      )}

      {allPosts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ fontSize: 28, fontWeight: 300, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: 16 }}>
            Nothing here yet.
          </p>
          <p style={{ fontSize: 15, color: 'var(--color-ink-mute)', marginBottom: 32 }}>
            This blog is empty.
          </p>
          <Link href="/signup" className="btn-primary">Start your own blog</Link>
        </div>
      )}
    </div>
  );
}
