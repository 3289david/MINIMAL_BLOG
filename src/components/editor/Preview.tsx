'use client';

import { useEffect, useState } from 'react';

interface PreviewProps {
  title: string;
  content: string;
}

export default function Preview({ title, content }: PreviewProps) {
  const [html, setHtml] = useState('');

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!content.trim()) {
        setHtml('');
        return;
      }
      try {
        const { markdownToHtml } = await import('@/lib/markdown');
        const result = await markdownToHtml(content);
        if (!cancelled) setHtml(result);
      } catch {
        if (!cancelled) setHtml('');
      }
    }, 100);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [content]);

  return (
    <div>
      {title && (
        <h1
          style={{
            fontSize: '2rem',
            fontWeight: 300,
            letterSpacing: '-0.04em',
            marginBottom: '1.5rem',
            color: 'var(--color-ink)',
            lineHeight: 1.25,
          }}
        >
          {title}
        </h1>
      )}

      {html ? (
        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <p style={{ color: 'var(--color-ink-mute)', fontSize: 15, fontStyle: 'italic' }}>
          Nothing to preview yet. Start writing.
        </p>
      )}
    </div>
  );
}
