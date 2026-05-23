import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'About this blog.',
};

export default function AboutPage() {
  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px 80px' }}>
      <h1
        style={{
          fontSize: '2rem',
          fontWeight: 300,
          letterSpacing: '-0.04em',
          marginBottom: 24,
          color: 'var(--color-ink)',
        }}
      >
        About
      </h1>

      <div className="prose">
        <p>
          This is a minimal blog. Text first, everything else second.
        </p>

        <p>
          Built for fast writing — on mobile, on desktop, anywhere. No heavy editors,
          no complicated interfaces. Open, write, publish.
        </p>

        <h2>Philosophy</h2>
        <p>
          The best writing tools get out of the way. Every button removed, every animation
          simplified, every millisecond saved is focus returned to what matters: the words.
        </p>

        <h2>Features</h2>
        <ul>
          <li>Markdown with live preview</li>
          <li>Auto-save every 2 seconds</li>
          <li>Offline draft writing</li>
          <li>Focus mode — hides all UI</li>
          <li>Quick notes (short-form)</li>
          <li>Tag and series organization</li>
          <li>Reading time estimates</li>
          <li>Installable as a PWA</li>
        </ul>

        <h2>Stack</h2>
        <ul>
          <li>Next.js 15 (App Router, SSR)</li>
          <li>TypeScript</li>
          <li>SQLite via better-sqlite3</li>
          <li>Tailwind CSS 4</li>
          <li>Inter font</li>
        </ul>
      </div>
    </div>
  );
}
