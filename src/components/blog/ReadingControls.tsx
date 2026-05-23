'use client';

import { useState } from 'react';

export default function ReadingControls() {
  const [fontSize, setFontSize] = useState(17);
  const [open, setOpen] = useState(false);

  const applyFontSize = (size: number) => {
    const clamped = Math.min(22, Math.max(14, size));
    setFontSize(clamped);
    // Apply to all .prose elements
    document.querySelectorAll('.prose').forEach(el => {
      (el as HTMLElement).style.fontSize = `${clamped}px`;
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 8,
      }}
    >
      {open && (
        <div
          style={{
            background: 'var(--color-canvas)',
            border: '1px solid var(--color-hairline)',
            borderRadius: 10,
            padding: '12px 14px',
            boxShadow: 'var(--shadow-2)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            minWidth: 160,
          }}
        >
          {/* Font size */}
          <div>
            <p style={{ fontSize: 10, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-ink-mute)', marginBottom: 8 }}>
              Text size
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => applyFontSize(fontSize - 1)}
                style={{
                  width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--color-hairline)',
                  background: 'var(--color-canvas-soft)', cursor: 'pointer', fontSize: 16, lineHeight: 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit',
                  color: 'var(--color-ink)',
                }}
                aria-label="Decrease font size"
              >
                -
              </button>
              <span style={{ fontSize: 13, fontFeatureSettings: '"tnum"', color: 'var(--color-ink)', minWidth: 32, textAlign: 'center' }}>
                {fontSize}px
              </span>
              <button
                onClick={() => applyFontSize(fontSize + 1)}
                style={{
                  width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--color-hairline)',
                  background: 'var(--color-canvas-soft)', cursor: 'pointer', fontSize: 16, lineHeight: 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit',
                  color: 'var(--color-ink)',
                }}
                aria-label="Increase font size"
              >
                +
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: 'var(--color-canvas)',
          border: '1px solid var(--color-hairline)',
          boxShadow: 'var(--shadow-1)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--color-ink-mute)',
          transition: 'box-shadow 0.15s ease',
        }}
        aria-label="Reading controls"
        aria-expanded={open}
      >
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
          <path
            d="M2 4h11M2 7.5h11M2 11h7"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
