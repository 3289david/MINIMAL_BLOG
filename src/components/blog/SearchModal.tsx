'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import type { PostSummary } from '@/types';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PostSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setResults([]);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const search = useCallback(async (q: string) => {
    if (!q.trim() || q.length < 2) {
      setResults([]);
      return;
    }

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
        signal: abortRef.current.signal,
      });
      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
      }
    } catch {
      // AbortError is fine
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 200);
    return () => clearTimeout(timer);
  }, [query, search]);

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 80,
        paddingLeft: 16,
        paddingRight: 16,
      }}
    >
      {/* Backdrop */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(13, 37, 61, 0.4)',
          backdropFilter: 'blur(4px)',
        }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        className="fade-in"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 560,
          background: 'var(--color-canvas)',
          borderRadius: 12,
          boxShadow: 'var(--shadow-2)',
          border: '1px solid var(--color-hairline)',
          overflow: 'hidden',
        }}
        role="dialog"
        aria-label="Search"
      >
        {/* Search input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 16px',
            borderBottom: results.length > 0 ? '1px solid var(--color-hairline)' : 'none',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 15 15" fill="none" aria-hidden="true">
            <path
              d="M10 6.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM9.5 10.207l3.146 3.147a.5.5 0 0 0 .708-.708L10.207 9.5A4.5 4.5 0 1 0 9.5 10.207Z"
              fill="var(--color-ink-mute)"
              fillRule="evenodd"
              clipRule="evenodd"
            />
          </svg>

          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search posts..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: 15,
              fontWeight: 300,
              color: 'var(--color-ink)',
              background: 'transparent',
              fontFamily: 'inherit',
            }}
          />

          {loading && (
            <div
              style={{
                width: 16,
                height: 16,
                border: '2px solid var(--color-hairline)',
                borderTopColor: 'var(--color-primary)',
                borderRadius: '50%',
                animation: 'spin 0.6s linear infinite',
                flexShrink: 0,
              }}
            />
          )}

          <kbd
            style={{
              fontSize: 11,
              color: 'var(--color-ink-mute)',
              background: 'var(--color-canvas-soft)',
              border: '1px solid var(--color-hairline)',
              borderRadius: 4,
              padding: '2px 5px',
              flexShrink: 0,
            }}
          >
            Esc
          </kbd>
        </div>

        {/* Results */}
        {results.length > 0 && (
          <ul style={{ listStyle: 'none', padding: '8px 0', maxHeight: 400, overflowY: 'auto' }}>
            {results.map(post => (
              <li key={post.id}>
                <Link
                  href={`/${post.slug}`}
                  onClick={onClose}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    padding: '10px 16px',
                    textDecoration: 'none',
                    transition: 'background 0.1s ease',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-canvas-soft)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 400,
                      color: 'var(--color-ink)',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {post.title || 'Untitled'}
                  </span>
                  {post.excerpt && (
                    <span
                      style={{
                        fontSize: 12,
                        color: 'var(--color-ink-mute)',
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {post.excerpt}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {/* Empty state */}
        {!loading && query.length >= 2 && results.length === 0 && (
          <div
            style={{
              padding: '24px 16px',
              textAlign: 'center',
              fontSize: 14,
              color: 'var(--color-ink-mute)',
            }}
          >
            No results for &ldquo;{query}&rdquo;
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
