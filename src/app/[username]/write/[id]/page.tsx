import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { parseTags } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';
import Editor from '@/components/editor/Editor';
import type { Post } from '@/types';

interface Props { params: Promise<{ username: string; id: string }> }

export default async function EditPostPage({ params }: Props) {
  const { username, id } = await params;

  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.username !== username) {
    redirect('/login');
  }

  const rows = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!rows[0]) notFound();
  if (rows[0].userId !== currentUser.id) notFound();

  const r = rows[0];
  const post: Post = {
    id: r.id,
    userId: r.userId,
    title: r.title,
    slug: r.slug,
    content: r.content,
    excerpt: r.excerpt,
    status: r.status,
    type: r.type as 'post' | 'note',
    tags: parseTags(r.tags),
    series: r.series,
    seriesOrder: r.seriesOrder,
    views: r.views,
    readingTime: r.readingTime,
    publishedAt: r.publishedAt,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };

  return <Editor post={post} mode="edit" username={username} />;
}
