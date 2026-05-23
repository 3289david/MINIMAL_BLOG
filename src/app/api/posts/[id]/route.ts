import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { now, parseTags, stringifyTags } from '@/lib/utils';
import { calculateReadingTime, generateExcerpt } from '@/lib/markdown';
import { eq } from 'drizzle-orm';
import type { Post, UpdatePostInput } from '@/types';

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

// GET /api/posts/[id]
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const result = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    if (!result.length) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }
    return NextResponse.json(rowToPost(result[0]));
  } catch (error) {
    console.error('GET /api/posts/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}

// PUT /api/posts/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body: Partial<UpdatePostInput> = await req.json();
    const existing = await db.select().from(posts).where(eq(posts.id, id)).limit(1);

    if (!existing.length) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const current = existing[0];
    const content = body.content ?? current.content;
    const title = body.title ?? current.title;
    const excerpt = body.excerpt ?? (content !== current.content ? generateExcerpt(content) : current.excerpt);
    const readingTime = content !== current.content
      ? calculateReadingTime(content)
      : current.readingTime;

    const wasPublished = current.status === 'published';
    const nowPublished = body.status === 'published';
    const publishedAt = !wasPublished && nowPublished ? now() : current.publishedAt;

    const updates = {
      title,
      content,
      excerpt,
      status: body.status ?? current.status,
      type: body.type ?? current.type,
      tags: body.tags ? stringifyTags(body.tags) : current.tags,
      series: body.series !== undefined ? (body.series || null) : current.series,
      seriesOrder: body.seriesOrder !== undefined ? (body.seriesOrder || null) : current.seriesOrder,
      readingTime,
      publishedAt,
      updatedAt: now(),
    };

    await db.update(posts).set(updates).where(eq(posts.id, id));

    const updated = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    return NextResponse.json(rowToPost(updated[0]));
  } catch (error) {
    console.error('PUT /api/posts/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 });
  }
}

// DELETE /api/posts/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const existing = await db.select({ id: posts.id }).from(posts).where(eq(posts.id, id)).limit(1);
    if (!existing.length) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }
    await db.delete(posts).where(eq(posts.id, id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/posts/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });
  }
}
