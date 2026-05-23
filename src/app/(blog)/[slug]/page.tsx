import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { parseTags, formatDate } from '@/lib/utils';
import { markdownToHtml } from '@/lib/markdown';
import Link from 'next/link';
import type { Metadata } from 'next';
import ViewCounter from '@/components/blog/ViewCounter';
import SeriesNav from '@/components/blog/SeriesNav';
import ReadingControls from '@/components/blog/ReadingControls';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const rows = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
    if (!rows.length) return { title: 'Not Found' };
    const post = rows[0];
    return {
      title: post.title || 'Untitled',
      description: post.excerpt || undefined,
      openGraph: {
        title: post.title || 'Untitled',
        description: post.excerpt || undefined,
        type: 'article',
        publishedTime: post.publishedAt || undefined,
      },
    };
  } catch {
    return { title: 'Post' };
  }
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;

  let post;
  try {
    const rows = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
    if (!rows.length) notFound();
    post = rows[0];
  } catch {
    notFound();
  }

  if (post.status !== 'published') notFound();

  const html = await markdownToHtml(post.content);
  const tags = parseTags(post.tags);

  // Get series posts if in a series
  let seriesPosts = null;
  if (post.series) {
    try {
      const rows = await db
        .select()
        .from(posts)
        .where(eq(posts.series, post.series));
      if (rows.length > 1) {
        seriesPosts = rows
          .filter(p => p.status === 'published')
          .sort((a, b) => (a.seriesOrder || 0) - (b.seriesOrder || 0))
          .map(p => ({ id: p.id, title: p.title, slug: p.slug, seriesOrder: p.seriesOrder }));
      }
    } catch { /* ignore */ }
  }

  return (
    <article
      style={{
        maxWidth: 720,
        margin: '0 auto',
        padding: '48px 24px 80px',
      }}
    >
      {/* Back link */}
      <Link
        href="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 13,
          color: 'var(--color-ink-mute)',
          textDecoration: 'none',
          marginBottom: 40,
          transition: 'color 0.12s ease',
        }}

      >
        <svg width="13" height="13" viewBox="0 0 15 15" fill="none" aria-hidden="true">
          <path
            d="M6.854 3.146a.5.5 0 0 1 0 .708L3.707 7H12.5a.5.5 0 0 1 0 1H3.707l3.147 3.146a.5.5 0 0 1-.708.708l-4-4a.5.5 0 0 1 0-.708l4-4a.5.5 0 0 1 .708 0Z"
            fill="currentColor"
            fillRule="evenodd"
            clipRule="evenodd"
          />
        </svg>
        All posts
      </Link>

      {/* Series nav — above title */}
      {seriesPosts && (
        <SeriesNav
          series={post.series!}
          posts={seriesPosts}
          currentSlug={post.slug}
        />
      )}

      {/* Header */}
      <header style={{ marginBottom: 32 }}>
        {post.type === 'note' && (
          <span
            style={{
              display: 'inline-block',
              fontSize: 11,
              fontWeight: 400,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-ink-mute)',
              marginBottom: 10,
            }}
          >
            Note
          </span>
        )}

        <h1
          style={{
            fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
            fontWeight: 300,
            letterSpacing: '-0.04em',
            lineHeight: 1.2,
            color: 'var(--color-ink)',
            marginBottom: 16,
          }}
        >
          {post.title || 'Untitled'}
        </h1>

        {/* Meta */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {post.publishedAt && (
            <time
              dateTime={post.publishedAt}
              style={{ fontSize: 13, color: 'var(--color-ink-mute)', fontFeatureSettings: '"tnum"' }}
            >
              {formatDate(post.publishedAt)}
            </time>
          )}

          {post.readingTime > 0 && (
            <span style={{ fontSize: 13, color: 'var(--color-ink-mute)' }}>
              {post.readingTime} min read
            </span>
          )}

          <ViewCounter slug={post.slug} initialViews={post.views} />
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
            {tags.map(tag => (
              <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`} className="tag-pill">
                {tag}
              </Link>
            ))}
          </div>
        )}
      </header>

      <hr style={{ border: 'none', borderTop: '1px solid var(--color-hairline)', marginBottom: 40 }} />

      {/* Content */}
      <div
        className="prose"
        dangerouslySetInnerHTML={{ __html: html }}
        style={{ maxWidth: '100%' }}
      />

      {/* Reading controls (floating) */}
      <ReadingControls />

      {/* Edit link */}
      <div
        style={{
          marginTop: 64,
          paddingTop: 24,
          borderTop: '1px solid var(--color-hairline)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Link href="/" className="btn-ghost" style={{ fontSize: 13 }}>
          All posts
        </Link>
        <Link href={`/write/${post.id}`} className="btn-ghost" style={{ fontSize: 13 }}>
          Edit
        </Link>
      </div>
    </article>
  );
}
