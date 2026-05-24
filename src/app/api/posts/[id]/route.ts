import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { parseTags, stringifyTags, now } from '@/lib/utils';
import { calculateReadingTime, generateExcerpt } from '@/lib/markdown';
import { getCurrentUser } from '@/lib/auth';
import type { Post } from '@/types';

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

interface RouteParams { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  try {
    const rows = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(rowToPost(rows[0]));
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const rows = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (rows[0].userId && rows[0].userId !== currentUser.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { title, content, excerpt, status, type, tags, series, seriesOrder } = body;
    const existing = rows[0];

    const updates: Partial<typeof posts.$inferInsert> = { updatedAt: now() };

    if (title   !== undefined) updates.title = title;
    if (content !== undefined) {
      updates.content     = content;
      updates.readingTime = calculateReadingTime(content);
      updates.excerpt     = excerpt || generateExcerpt(content);
    }
    if (excerpt !== undefined) updates.excerpt = excerpt;
    if (status  !== undefined) {
      updates.status = status;
      if (status === 'published' && !existing.publishedAt) updates.publishedAt = now();
    }
    if (type        !== undefined) updates.type        = type;
    if (tags        !== undefined) updates.tags        = stringifyTags(tags);
    if (series      !== undefined) updates.series      = series || null;
    if (seriesOrder !== undefined) updates.seriesOrder = seriesOrder;

    await db.update(posts).set(updates).where(eq(posts.id, id));
    const updated = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    return NextResponse.json(rowToPost(updated[0]));
  } catch (err) {
    console.error('PUT /api/posts/[id]', err);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const rows = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (rows[0].userId && rows[0].userId !== currentUser.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    await db.delete(posts).where(eq(posts.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
