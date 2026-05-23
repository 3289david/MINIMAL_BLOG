import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq, sql } from 'drizzle-orm';

// POST /api/views/[slug] — increment view count
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  try {
    await db
      .update(posts)
      .set({ views: sql`${posts.views} + 1` })
      .where(eq(posts.slug, slug));

    const result = await db
      .select({ views: posts.views })
      .from(posts)
      .where(eq(posts.slug, slug))
      .limit(1);

    return NextResponse.json({ views: result[0]?.views ?? 0 });
  } catch (error) {
    console.error('POST /api/views/[slug] error:', error);
    return NextResponse.json({ error: 'Failed to increment views' }, { status: 500 });
  }
}
