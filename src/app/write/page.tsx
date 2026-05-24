import Editor from '@/components/editor/Editor';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Write' };

// No auth check — anyone can write. Publish requires sign-in (handled in Editor).
export default function WritePage() {
  return <Editor mode="new" />;
}
