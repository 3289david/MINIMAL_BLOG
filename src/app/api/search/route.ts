import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq, like, or } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';
import type { PostSummary } from '@/types';

// GET /api/search?q=query
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.trim().toLowerCase();

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const allPosts = await db
      .select()
      .from(posts)
      .where(eq(posts.status, 'published'));

    const results = allPosts
      .filter(p => {
        const title = p.title.toLowerCase();
        const content = p.content.toLowerCase();
        const excerpt = (p.excerpt || '').toLowerCase();
        const tags = parseTags(p.tags).join(' ').toLowerCase();
        return title.includes(q) || content.includes(q) || excerpt.includes(q) || tags.includes(q);
      })
      .slice(0, 10)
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
      } as PostSummary));

    return NextResponse.json({ results });
  } catch (error) {
    console.error('GET /api/search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
