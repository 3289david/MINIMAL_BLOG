import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';
import Editor from '@/components/editor/Editor';
import type { Post } from '@/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: PageProps) {
  const { id } = await params;

  let post: Post;
  try {
    const rows = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    if (!rows.length) notFound();
    const r = rows[0];
    post = {
      id: r.id,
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
  } catch {
    notFound();
  }

  return <Editor post={post} mode="edit" />;
}
