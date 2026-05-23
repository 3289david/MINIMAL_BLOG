import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { parseTags, formatDate, formatRelativeDate } from '@/lib/utils';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function DraftsPage() {
  const drafts = await db
    .select()
    .from(posts)
    .where(eq(posts.status, 'draft'))
    .orderBy(desc(posts.updatedAt));

  const published = await db
    .select()
    .from(posts)
    .where(eq(posts.status, 'published'))
    .orderBy(desc(posts.publishedAt));

  const allPosts = [
    ...drafts.map(p => ({ ...p, _status: 'draft' as const })),
    ...published.map(p => ({ ...p, _status: 'published' as const })),
  ];

  return (
    <div
      style={{
        maxWidth: 720,
        margin: '0 auto',
        padding: '32px 24px 64px',
        minHeight: '100vh',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 32,
          gap: 12,
        }}
      >
        <h1
          style={{
            fontSize: '1.375rem',
            fontWeight: 300,
            letterSpacing: '-0.024em',
            color: 'var(--color-ink)',
          }}
        >
          All posts
        </h1>

        <Link href="/write" className="btn-primary" style={{ padding: '6px 14px', minHeight: 36 }}>
          <svg width="13" height="13" viewBox="0 0 15 15" fill="none" aria-hidden="true">
            <path d="M8 2.75a.75.75 0 0 0-1.5 0V7H2.75a.75.75 0 0 0 0 1.5H6.5v4.25a.75.75 0 0 0 1.5 0V8.5h4.25a.75.75 0 0 0 0-1.5H8V2.75Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"/>
          </svg>
          New post
        </Link>
      </div>

      {/* Drafts */}
      {drafts.length > 0 && (
        <section style={{ marginBottom: 40 }}>
          <p
            style={{
              fontSize: 11,
              fontWeight: 400,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-ink-mute)',
              marginBottom: 8,
            }}
          >
            Drafts ({drafts.length})
          </p>

          <div>
            {drafts.map(post => (
              <DraftRow key={post.id} post={post} status="draft" />
            ))}
          </div>
        </section>
      )}

      {/* Published */}
      {published.length > 0 && (
        <section>
          <p
            style={{
              fontSize: 11,
              fontWeight: 400,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-ink-mute)',
              marginBottom: 8,
            }}
          >
            Published ({published.length})
          </p>

          <div>
            {published.map(post => (
              <DraftRow key={post.id} post={post} status="published" />
            ))}
          </div>
        </section>
      )}

      {allPosts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ color: 'var(--color-ink-mute)', marginBottom: 20 }}>No posts yet.</p>
          <Link href="/write" className="btn-primary">Write your first post</Link>
        </div>
      )}
    </div>
  );
}

function DraftRow({
  post,
  status,
}: {
  post: { id: string; title: string; slug: string; updatedAt: string; publishedAt: string | null; views: number; tags: string; type: string };
  status: 'draft' | 'published';
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 0',
        borderBottom: '1px solid var(--color-hairline)',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <Link
          href={`/write/${post.id}`}
          style={{
            fontSize: 14,
            fontWeight: 300,
            color: 'var(--color-ink)',
            textDecoration: 'none',
            letterSpacing: '-0.01em',
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {post.title || 'Untitled'}
        </Link>

        <p style={{ fontSize: 12, color: 'var(--color-ink-mute)', marginTop: 2 }}>
          {status === 'published'
            ? post.publishedAt ? formatDate(post.publishedAt) : 'Published'
            : `Edited ${formatRelativeDate(post.updatedAt)}`}
          {status === 'published' && post.views > 0 && (
            <span style={{ marginLeft: 8, fontFeatureSettings: '"tnum"' }}>
              {post.views.toLocaleString()} views
            </span>
          )}
        </p>
      </div>

      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        {status === 'published' && (
          <Link
            href={`/${post.slug}`}
            className="btn-ghost"
            style={{ fontSize: 12, padding: '4px 10px', minHeight: 32 }}
          >
            View
          </Link>
        )}
        <Link
          href={`/write/${post.id}`}
          className="btn-ghost"
          style={{ fontSize: 12, padding: '4px 10px', minHeight: 32 }}
        >
          Edit
        </Link>
      </div>
    </div>
  );
}
