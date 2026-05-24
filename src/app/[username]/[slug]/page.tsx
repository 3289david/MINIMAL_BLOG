import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { posts, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { parseTags, formatDate } from '@/lib/utils';
import { markdownToHtml } from '@/lib/markdown';
import Link from 'next/link';
import type { Metadata } from 'next';
import ViewCounter from '@/components/blog/ViewCounter';
import ReadingControls from '@/components/blog/ReadingControls';
import { getCurrentUser } from '@/lib/auth';

interface Props { params: Promise<{ username: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username, slug } = await params;
  try {
    const ownerRows = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
    if (!ownerRows[0]) return { title: 'Not Found' };
    const rows = await db.select().from(posts)
      .where(and(eq(posts.slug, slug), eq(posts.userId, ownerRows[0].id))).limit(1);
    if (!rows[0]) return { title: 'Not Found' };
    return {
      title: rows[0].title || 'Untitled',
      description: rows[0].excerpt || undefined,
      openGraph: { title: rows[0].title || 'Untitled', type: 'article', publishedTime: rows[0].publishedAt || undefined },
    };
  } catch {
    return { title: 'Post' };
  }
}

export const dynamic = 'force-dynamic';

export default async function PostPage({ params }: Props) {
  const { username, slug } = await params;

  const ownerRows = await db.select().from(users).where(eq(users.username, username)).limit(1);
  if (!ownerRows[0]) notFound();

  const rows = await db.select().from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.userId, ownerRows[0].id))).limit(1);
  if (!rows[0] || rows[0].status !== 'published') notFound();

  const post = rows[0];
  const html = await markdownToHtml(post.content);
  const tags = parseTags(post.tags);

  const currentUser = await getCurrentUser();
  const isOwner = currentUser?.id === ownerRows[0].id;

  return (
    <article style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px 80px' }}>
      <Link
        href={`/${username}`}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--color-ink-mute)', textDecoration: 'none', marginBottom: 40 }}
      >
        <svg width="13" height="13" viewBox="0 0 15 15" fill="none">
          <path d="M6.854 3.146a.5.5 0 0 1 0 .708L3.707 7H12.5a.5.5 0 0 1 0 1H3.707l3.147 3.146a.5.5 0 0 1-.708.708l-4-4a.5.5 0 0 1 0-.708l4-4a.5.5 0 0 1 .708 0Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
        </svg>
        All posts
      </Link>

      <header style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 300, letterSpacing: '-0.04em', lineHeight: 1.2, color: 'var(--color-ink)', marginBottom: 16 }}>
          {post.title || 'Untitled'}
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {post.publishedAt && (
            <time dateTime={post.publishedAt} style={{ fontSize: 13, color: 'var(--color-ink-mute)' }}>
              {formatDate(post.publishedAt)}
            </time>
          )}
          {post.readingTime > 0 && (
            <span style={{ fontSize: 13, color: 'var(--color-ink-mute)' }}>{post.readingTime} min read</span>
          )}
          <ViewCounter slug={post.slug} initialViews={post.views} />
        </div>

        {tags.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
            {tags.map(tag => (
              <span key={tag} className="tag-pill">{tag}</span>
            ))}
          </div>
        )}
      </header>

      <hr style={{ border: 'none', borderTop: '1px solid var(--color-hairline)', marginBottom: 40 }} />

      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

      <ReadingControls />

      <div style={{ marginTop: 64, paddingTop: 24, borderTop: '1px solid var(--color-hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <Link href={`/${username}`} className="btn-ghost" style={{ fontSize: 13 }}>All posts</Link>
        {isOwner && (
          <Link href={`/${username}/write/${post.id}`} className="btn-ghost" style={{ fontSize: 13 }}>Edit</Link>
        )}
      </div>
    </article>
  );
}
