import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';

// GET /api/tags
export async function GET() {
  try {
    const allPosts = await db
      .select({ tags: posts.tags })
      .from(posts)
      .where(eq(posts.status, 'published'));

    const tagCounts = new Map<string, number>();

    for (const post of allPosts) {
      const tags = parseTags(post.tags);
      for (const tag of tags) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }

    const tags = Array.from(tagCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    return NextResponse.json({ tags });
  } catch (error) {
    console.error('GET /api/tags error:', error);
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}
