import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';
import PostCard from '@/components/blog/PostCard';
import Link from 'next/link';
import type { PostSummary } from '@/types';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ tag: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  return {
    title: `#${decoded}`,
    description: `Posts tagged with ${decoded}.`,
  };
}

export default async function TagPage({ params }: PageProps) {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);

  const allPosts = await db
    .select()
    .from(posts)
    .where(eq(posts.status, 'published'))
    .orderBy(desc(posts.publishedAt));

  const filtered: PostSummary[] = allPosts
    .filter(p => parseTags(p.tags).includes(decoded))
    .map(p => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      type: p.type,
      tags: parseTags(p.tags),
      series: p.series,
      seriesOrder: p.seriesOrder,
      views: p.views,
      readingTime: p.readingTime,
      publishedAt: p.publishedAt,
      createdAt: p.createdAt,
    }));

  if (filtered.length === 0) notFound();

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px 64px' }}>
      <div style={{ marginBottom: 32 }}>
        <Link
          href="/tags"
          style={{ fontSize: 13, color: 'var(--color-ink-mute)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 12 }}
        >
          <svg width="12" height="12" viewBox="0 0 15 15" fill="none" aria-hidden="true">
            <path d="M6.854 3.146a.5.5 0 0 1 0 .708L3.707 7H12.5a.5.5 0 0 1 0 1H3.707l3.147 3.146a.5.5 0 0 1-.708.708l-4-4a.5.5 0 0 1 0-.708l4-4a.5.5 0 0 1 .708 0Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"/>
          </svg>
          All tags
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="tag-pill" style={{ fontSize: 12, padding: '4px 10px' }}>
            {decoded}
          </span>
          <span style={{ fontSize: 13, color: 'var(--color-ink-mute)', fontFeatureSettings: '"tnum"' }}>
            {filtered.length} {filtered.length === 1 ? 'post' : 'posts'}
          </span>
        </div>
      </div>

      <div>
        {filtered.map(post => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
