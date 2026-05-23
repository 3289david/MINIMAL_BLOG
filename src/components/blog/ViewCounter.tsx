'use client';

import { useEffect, useState } from 'react';

interface ViewCounterProps {
  slug: string;
  initialViews: number;
}

export default function ViewCounter({ slug, initialViews }: ViewCounterProps) {
  const [views, setViews] = useState(initialViews);

  useEffect(() => {
    // Increment view count
    fetch(`/api/views/${encodeURIComponent(slug)}`, { method: 'POST' })
      .then(r => r.json())
      .then(data => {
        if (typeof data.views === 'number') setViews(data.views);
      })
      .catch(() => { /* ignore */ });
  }, [slug]);

  if (views <= 0) return null;

  return (
    <span
      style={{
        fontSize: 13,
        color: 'var(--color-ink-mute)',
        fontFeatureSettings: '"tnum"',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <svg width="12" height="12" viewBox="0 0 15 15" fill="none" aria-hidden="true">
        <path
          d="M7.5 11C4.47 11 1.95 9.04 1.05 7.5c.9-1.54 3.42-3.5 6.45-3.5S13.05 5.96 13.95 7.5C13.05 9.04 10.53 11 7.5 11Zm0-8C3.58 3 .37 5.53.07 7.26a.5.5 0 0 0 0 .48C.37 9.47 3.58 12 7.5 12s7.13-2.53 7.43-4.26a.5.5 0 0 0 0-.48C14.63 5.53 11.42 3 7.5 3Zm0 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
        />
      </svg>
      {views.toLocaleString()}
    </span>
  );
}
