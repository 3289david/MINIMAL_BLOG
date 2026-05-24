import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { db } from '@/lib/db';
import { posts, users } from '@/lib/db/schema';
import { generateSlug, now, parseTags, stringifyTags } from '@/lib/utils';
import { calculateReadingTime, generateExcerpt } from '@/lib/markdown';
import { eq, desc, and } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import type { Post, PostSummary, CreatePostInput } from '@/types';

function rowToPost(r: typeof posts.$inferSelect): Post {
  return {
    id: r.id,
    userId: r.userId,
    title: r.title,
    slug: r.slug,
    content: r.content,
    excerpt: r.excerpt,
    status: r.status,
    type: r.type,
    tags: parseTags(r.tags),
    series: r.series,
    seriesOrder: r.seriesOrder,
    views: r.views,
    readingTime: r.readingTime,
    publishedAt: r.publishedAt,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function rowToSummary(r: typeof posts.$inferSelect): PostSummary {
  return {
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
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const username = searchParams.get('username');
  const status   = searchParams.get('status') || 'published';
  const tag      = searchParams.get('tag');
  const type     = searchParams.get('type');
  const limit    = parseInt(searchParams.get('limit')  || '50');
  const offset   = parseInt(searchParams.get('offset') || '0');
  const includeDrafts = searchParams.get('include_drafts') === 'true';

  try {
    const conditions = [];

    if (username) {
      const userRows = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
      if (!userRows[0]) return NextResponse.json({ posts: [], total: 0 });
      conditions.push(eq(posts.userId, userRows[0].id));
    }

    if (!includeDrafts) {
      conditions.push(eq(posts.status, status === 'draft' ? 'draft' : 'published'));
    }

    if (type) conditions.push(eq(posts.type, type as 'post' | 'note'));

    const rows = await db.select().from(posts)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
      .limit(limit).offset(offset);

    let filtered = rows;
    if (tag) filtered = rows.filter(p => parseTags(p.tags).includes(tag));

    return NextResponse.json({ posts: filtered.map(rowToSummary), total: filtered.length });
  } catch (err) {
    console.error('GET /api/posts', err);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body: CreatePostInput = await req.json();
    const { title, content, excerpt, status, type, tags, series, seriesOrder } = body;

    const id = nanoid(12);
    let slug = generateSlug(title || '');
    const existing = await db.select({ slug: posts.slug }).from(posts).where(eq(posts.slug, slug));
    if (existing.length > 0) slug = `${slug}-${nanoid(4)}`;

    const readingTime  = calculateReadingTime(content || '');
    const auto_excerpt = excerpt || (content ? generateExcerpt(content) : null);
    const timestamp    = now();

    const newPost = {
      id,
      userId: currentUser.id,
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
  } catch (err) {
    console.error('POST /api/posts', err);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}
