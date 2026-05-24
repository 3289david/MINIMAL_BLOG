import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import Editor from '@/components/editor/Editor';
import type { Metadata } from 'next';

interface Props { params: Promise<{ username: string }> }

export const metadata: Metadata = { title: 'Write' };

export default async function WritePage({ params }: Props) {
  const { username } = await params;

  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.username !== username) {
    redirect(`/login`);
  }

  return <Editor mode="new" username={username} />;
}
