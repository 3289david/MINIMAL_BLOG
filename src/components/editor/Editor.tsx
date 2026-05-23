'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { Post, PostType } from '@/types';
import Preview from './Preview';
import TagInput from './TagInput';

interface EditorProps {
  post?: Post;
  mode?: 'new' | 'edit';
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error';
type ViewMode = 'write' | 'preview' | 'split';

// Auto-save to localStorage
const DRAFT_KEY = (id: string) => `draft:${id}`;

export default function Editor({ post, mode = 'new' }: EditorProps) {
  const router = useRouter();

  const [title, setTitle] = useState(post?.title || '');
  const [content, setContent] = useState(post?.content || '');
  const [tags, setTags] = useState<string[]>(post?.tags || []);
  const [postType, setPostType] = useState<PostType>(post?.type || 'post');
  const [series, setSeries] = useState(post?.series || '');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [viewMode, setViewMode] = useState<ViewMode>('write');
  const [focusMode, setFocusMode] = useState(false);
  const [showMeta, setShowMeta] = useState(false);
  const [postId, setPostId] = useState(post?.id || null);

  const titleRef = useRef<HTMLTextAreaElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef({ title, content, tags, postType, series });

  // Auto-resize textareas
  const resize = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  };

  useEffect(() => { resize(titleRef.current); }, [title]);
  useEffect(() => { resize(contentRef.current); }, [content]);

  // Load from localStorage on mount (offline draft recovery)
  useEffect(() => {
    const localKey = DRAFT_KEY(postId || 'new');
    const saved = localStorage.getItem(localKey);
    if (saved && !post) {
      try {
        const draft = JSON.parse(saved);
        if (draft.title) setTitle(draft.title);
        if (draft.content) setContent(draft.content);
        if (draft.tags) setTags(draft.tags);
      } catch { /* ignore */ }
    }
  }, [post, postId]);

  // Auto-save logic
  const save = useCallback(async (publish = false) => {
    const curr = { title, content, tags, postType, series };
    const last = lastSavedRef.current;

    // Save to localStorage first (offline fallback)
    localStorage.setItem(DRAFT_KEY(postId || 'new'), JSON.stringify(curr));

    // Skip server save if nothing changed and not publishing
    const changed =
      curr.title !== last.title ||
      curr.content !== last.content ||
      JSON.stringify(curr.tags) !== JSON.stringify(last.tags) ||
      curr.postType !== last.postType ||
      curr.series !== last.series;

    if (!changed && !publish && postId) return;

    setSaveState('saving');
    try {
      const payload = {
        title,
        content,
        tags,
        type: postType,
        series: series || undefined,
        status: publish ? 'published' : 'draft',
      };

      let res: Response;
      if (postId) {
        res = await fetch(`/api/posts/${postId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error('Save failed');

      const data = await res.json();
      if (!postId) {
        setPostId(data.id);
        // Update URL without full navigation
        window.history.replaceState(null, '', `/write/${data.id}`);
      }

      lastSavedRef.current = curr;
      setSaveState('saved');

      if (publish) {
        router.push(`/${data.slug}`);
      }
    } catch {
      setSaveState('error');
    }

    // Reset save indicator after 2s
    setTimeout(() => setSaveState('idle'), 2500);
  }, [title, content, tags, postType, series, postId, router]);

  // Auto-save every 2 seconds after changes
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => save(), 2000);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [title, content, tags, postType, series, save]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        save();
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        setFocusMode(f => !f);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [save]);

  // Mobile: focus content after title Enter
  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      contentRef.current?.focus();
    }
  };

  const saveLabel = saveState === 'saving'
    ? 'Saving...'
    : saveState === 'saved'
    ? 'Saved'
    : saveState === 'error'
    ? 'Error'
    : 'Draft';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--color-canvas)',
      }}
      data-focus={focusMode}
    >
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 16px',
          borderBottom: '1px solid var(--color-hairline)',
          background: 'var(--color-canvas)',
          position: 'sticky',
          top: 0,
          zIndex: 20,
          opacity: focusMode ? 0 : 1,
          transition: 'opacity 0.3s ease',
          pointerEvents: focusMode ? 'none' : 'auto',
        }}
      >
        <a
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            color: 'var(--color-ink-mute)',
            textDecoration: 'none',
            marginRight: 4,
          }}
        >
          <BackIcon />
        </a>

        {/* Post type toggle */}
        <div
          style={{
            display: 'flex',
            background: 'var(--color-canvas-soft)',
            borderRadius: 9999,
            border: '1px solid var(--color-hairline)',
            padding: 2,
            gap: 2,
          }}
        >
          {(['post', 'note'] as PostType[]).map(t => (
            <button
              key={t}
              onClick={() => setPostType(t)}
              style={{
                fontSize: 12,
                fontWeight: 400,
                padding: '4px 10px',
                borderRadius: 9999,
                border: 'none',
                cursor: 'pointer',
                background: postType === t ? 'var(--color-canvas)' : 'transparent',
                color: postType === t ? 'var(--color-ink)' : 'var(--color-ink-mute)',
                boxShadow: postType === t ? 'var(--shadow-1)' : 'none',
                transition: 'all 0.15s ease',
                fontFamily: 'inherit',
                textTransform: 'capitalize',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* View mode toggle (desktop) */}
        <div
          style={{
            display: 'flex',
            gap: 2,
            marginLeft: 'auto',
          }}
        >
          {(['write', 'preview'] as ViewMode[]).map(m => (
            <button
              key={m}
              onClick={() => setViewMode(m)}
              className="btn-ghost"
              style={{
                fontSize: 12,
                padding: '4px 10px',
                minHeight: 32,
                background: viewMode === m ? 'var(--color-canvas-soft)' : 'transparent',
                color: viewMode === m ? 'var(--color-ink)' : 'var(--color-ink-mute)',
                borderColor: viewMode === m ? 'var(--color-hairline)' : 'transparent',
                textTransform: 'capitalize',
              }}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Meta toggle */}
        <button
          className="btn-ghost"
          onClick={() => setShowMeta(m => !m)}
          style={{ fontSize: 12, padding: '4px 10px', minHeight: 32 }}
        >
          <SettingsIcon />
        </button>

        {/* Focus mode */}
        <button
          className="btn-ghost"
          onClick={() => setFocusMode(f => !f)}
          title="Focus mode (Cmd+Shift+F)"
          style={{ fontSize: 12, padding: '4px 10px', minHeight: 32 }}
        >
          <FocusIcon />
        </button>

        {/* Save state */}
        <span
          className={`save-indicator ${saveState}`}
          style={{ marginLeft: 4 }}
        >
          {saveLabel}
        </span>

        {/* Publish */}
        <button
          className="btn-primary"
          onClick={() => save(true)}
          style={{ marginLeft: 4, padding: '6px 14px', minHeight: 36 }}
        >
          Publish
        </button>
      </div>

      {/* Meta panel */}
      {showMeta && !focusMode && (
        <div
          style={{
            background: 'var(--color-canvas-soft)',
            borderBottom: '1px solid var(--color-hairline)',
            padding: '16px 24px',
            display: 'flex',
            gap: 16,
            flexWrap: 'wrap',
            alignItems: 'flex-start',
          }}
        >
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ fontSize: 11, fontWeight: 400, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--color-ink-mute)', display: 'block', marginBottom: 6 }}>
              Tags
            </label>
            <TagInput tags={tags} onChange={setTags} />
          </div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ fontSize: 11, fontWeight: 400, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--color-ink-mute)', display: 'block', marginBottom: 6 }}>
              Series
            </label>
            <input
              className="input"
              placeholder="Series name (optional)"
              value={series}
              onChange={e => setSeries(e.target.value)}
              style={{ minHeight: 36, fontSize: 13 }}
            />
          </div>
        </div>
      )}

      {/* Content area */}
      <div style={{ flex: 1, maxWidth: 720, width: '100%', margin: '0 auto', padding: '32px 24px' }}>
        {viewMode === 'write' ? (
          <>
            {/* Title */}
            <textarea
              ref={titleRef}
              className="editor-title"
              placeholder="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              onKeyDown={handleTitleKeyDown}
              rows={1}
              style={{ display: 'block', width: '100%', marginBottom: 20 }}
            />

            {/* Content */}
            <textarea
              ref={contentRef}
              className="editor-content"
              placeholder={postType === 'note' ? 'Write a quick note...' : 'Start writing...'}
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={1}
              style={{ display: 'block', width: '100%' }}
            />
          </>
        ) : (
          <Preview title={title} content={content} />
        )}
      </div>

      {/* Exit focus mode on tap */}
      {focusMode && (
        <button
          onClick={() => setFocusMode(false)}
          style={{
            position: 'fixed',
            top: 12,
            right: 12,
            background: 'var(--color-canvas)',
            border: '1px solid var(--color-hairline)',
            borderRadius: 9999,
            padding: '6px 12px',
            fontSize: 12,
            color: 'var(--color-ink-mute)',
            cursor: 'pointer',
            zIndex: 50,
            boxShadow: 'var(--shadow-1)',
            fontFamily: 'inherit',
          }}
        >
          Exit focus
        </button>
      )}
    </div>
  );
}

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path
        d="M6.854 3.146a.5.5 0 0 1 0 .708L3.707 7H12.5a.5.5 0 0 1 0 1H3.707l3.147 3.146a.5.5 0 0 1-.708.708l-4-4a.5.5 0 0 1 0-.708l4-4a.5.5 0 0 1 .708 0Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path
        d="M7.5 1a6.5 6.5 0 1 0 0 13A6.5 6.5 0 0 0 7.5 1ZM5 7.5a2.5 2.5 0 1 1 5 0 2.5 2.5 0 0 1-5 0Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}

function FocusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path
        d="M1.5 1h3a.5.5 0 0 1 0 1H2v2.5a.5.5 0 0 1-1 0V1.5A.5.5 0 0 1 1.5 1Zm10 0h-3a.5.5 0 0 0 0 1H13v2.5a.5.5 0 0 0 1 0V1.5a.5.5 0 0 0-.5-.5ZM1.5 14h3a.5.5 0 0 0 0-1H2v-2.5a.5.5 0 0 0-1 0v3a.5.5 0 0 0 .5.5Zm10 0h-3a.5.5 0 0 1 0-1H13v-2.5a.5.5 0 0 1 1 0v3a.5.5 0 0 1-.5.5Z"
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
      />
    </svg>
  );
}
