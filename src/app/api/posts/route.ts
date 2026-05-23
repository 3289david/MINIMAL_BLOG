import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { generateSlug, now, parseTags, stringifyTags } from '@/lib/utils';
import { calculateReadingTime, generateExcerpt } from '@/lib/markdown';
import { eq, desc, and } from 'drizzle-orm';
import type { Post, PostSummary, CreatePostInput } from '@/types';

function rowToPost(row: typeof posts.$inferSelect): Post {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    content: row.content,
    excerpt: row.excerpt,
    status: row.status,
    type: row.type,
    tags: parseTags(row.tags),
    series: row.series,
    seriesOrder: row.seriesOrder,
    views: row.views,
    readingTime: row.readingTime,
    publishedAt: row.publishedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function rowToSummary(row: typeof posts.$inferSelect): PostSummary {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    type: row.type,
    tags: parseTags(row.tags),
    series: row.series,
    seriesOrder: row.seriesOrder,
    views: row.views,
    readingTime: row.readingTime,
    publishedAt: row.publishedAt,
    createdAt: row.createdAt,
  };
}

// GET /api/posts
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status   = searchParams.get('status') || 'published';
  const tag      = searchParams.get('tag');
  const type     = searchParams.get('type');
  const limit    = parseInt(searchParams.get('limit')  || '20');
  const offset   = parseInt(searchParams.get('offset') || '0');
  const includeDrafts = searchParams.get('include_drafts') === 'true';

  try {
    const conditions = [];
    if (!includeDrafts) {
      conditions.push(eq(posts.status, status === 'draft' ? 'draft' : 'published'));
    }
    if (type) {
      conditions.push(eq(posts.type, type as 'post' | 'note'));
    }

    const allPosts = await db
      .select()
      .from(posts)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    let filtered = allPosts;
    if (tag) {
      filtered = allPosts.filter(p => parseTags(p.tags).includes(tag));
    }

    return NextResponse.json({ posts: filtered.map(rowToSummary), total: filtered.length });
  } catch (error) {
    console.error('GET /api/posts error:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

// POST /api/posts
export async function POST(req: NextRequest) {
  try {
    const body: CreatePostInput = await req.json();
    const { title, content, excerpt, status, type, tags, series, seriesOrder } = body;

    const id   = nanoid(12);
    let slug   = generateSlug(title || '');

    // Ensure slug uniqueness
    const existing = await db.select({ slug: posts.slug }).from(posts).where(eq(posts.slug, slug));
    if (existing.length > 0) {
      slug = `${slug}-${nanoid(4)}`;
    }

    const readingTime  = calculateReadingTime(content || '');
    const auto_excerpt = excerpt || (content ? generateExcerpt(content) : null);
    const timestamp    = now();

    const newPost = {
      id,
      title:       title || '',
      slug,
      content:     content || '',
      excerpt:     auto_excerpt,
      status:      (status || 'draft') as 'draft' | 'published',
      type:        (type   || 'post')  as 'post'  | 'note',
      tags:        stringifyTags(tags || []),
      series:      series      || null,
      seriesOrder: seriesOrder || null,
      views:       0,
      readingTime,
      publishedAt: status === 'published' ? timestamp : null,
      createdAt:   timestamp,
      updatedAt:   timestamp,
    };

    await db.insert(posts).values(newPost);
    const created = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    return NextResponse.json(rowToPost(created[0]), { status: 201 });
  } catch (error) {
    console.error('POST /api/posts error:', error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}
