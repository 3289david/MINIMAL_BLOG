'use client';

import Link from 'next/link';
import type { PostSummary } from '@/types';
import { formatDate } from '@/lib/utils';

interface PostCardProps {
  post: PostSummary;
  compact?: boolean;
  username?: string;
}

export default function PostCard({ post, compact = false, username }: PostCardProps) {
  const isNote = post.type === 'note';
  const href = username ? `/${username}/${post.slug}` : `/${post.slug}`;

  return (
    <article
      style={{
        padding: compact ? '16px 0' : '24px 0',
        borderBottom: '1px solid var(--color-hairline)',
      }}
    >
      <Link
        href={href}
        style={{ display: 'block', textDecoration: 'none' }}
      >
        {/* Type badge for notes */}
        {isNote && (
          <span
            style={{
              display: 'inline-block',
              fontSize: 11,
              fontWeight: 400,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-ink-mute)',
              marginBottom: 6,
            }}
          >
            Note
          </span>
        )}

        {/* Title */}
        <h2
          style={{
            fontSize: compact ? 16 : 18,
            fontWeight: 300,
            letterSpacing: compact ? '-0.02em' : '-0.03em',
            color: 'var(--color-ink)',
            lineHeight: 1.4,
            marginBottom: post.excerpt ? 8 : 0,
            transition: 'color 0.12s ease',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-primary)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-ink)')}
        >
          {post.title || 'Untitled'}
        </h2>

        {/* Excerpt */}
        {!compact && post.excerpt && (
          <p
            style={{
              fontSize: 14,
              lineHeight: 1.6,
              color: 'var(--color-ink-mute)',
              marginBottom: 12,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {post.excerpt}
          </p>
        )}

        {/* Meta row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {post.publishedAt && (
            <span style={{ fontSize: 12, color: 'var(--color-ink-mute)', fontFeatureSettings: '"tnum"' }}>
              {formatDate(post.publishedAt)}
            </span>
          )}

          {post.readingTime > 0 && (
            <span style={{ fontSize: 12, color: 'var(--color-ink-mute)' }}>
              {post.readingTime} min read
            </span>
          )}

          {post.views > 0 && (
            <span
              style={{
                fontSize: 12,
                color: 'var(--color-ink-mute)',
                fontFeatureSettings: '"tnum"',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <EyeIcon />
              {post.views.toLocaleString()}
            </span>
          )}

          {/* Tags */}
          {post.tags.length > 0 && (
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {post.tags.slice(0, 3).map(tag => (
                <span key={tag} className="tag-pill" style={{ fontSize: 10 }}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}

function EyeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path
        d="M7.5 11C4.47 11 1.95 9.04 1.05 7.5c.9-1.54 3.42-3.5 6.45-3.5S13.05 5.96 13.95 7.5C13.05 9.04 10.53 11 7.5 11Zm0-8C3.58 3 .37 5.53.07 7.26a.5.5 0 0 0 0 .48C.37 9.47 3.58 12 7.5 12s7.13-2.53 7.43-4.26a.5.5 0 0 0 0-.48C14.63 5.53 11.42 3 7.5 3Zm0 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}
