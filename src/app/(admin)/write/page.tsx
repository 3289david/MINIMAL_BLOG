import type { Metadata } from 'next';
import Editor from '@/components/editor/Editor';

export const metadata: Metadata = {
  title: 'Write',
};

export default function WritePage() {
  return <Editor mode="new" />;
}
