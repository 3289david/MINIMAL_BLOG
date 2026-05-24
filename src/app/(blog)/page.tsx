import Link from 'next/link';
import { db } from '@/lib/db';
import { users, posts } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Minimal Blog — Free blogging platform',
  description: 'Start your free blog in seconds. Clean, fast, distraction-free writing.',
};

export const revalidate = 60;

async function getRecentBlogs() {
  try {
    const allUsers = await db.select({ id: users.id, username: users.username, blogTitle: users.blogTitle })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(8);
    return allUsers;
  } catch {
    return [];
  }
}

export default async function LandingPage() {
  const recentBlogs = await getRecentBlogs();

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '80px 24px 80px' }}>
      <h1 style={{
        fontSize: 'clamp(2rem, 6vw, 3.5rem)',
        fontWeight: 300,
        letterSpacing: '-0.05em',
        lineHeight: 1.1,
        color: 'var(--color-ink)',
        marginBottom: 20,
      }}>
        A writing platform<br />for thinkers.
      </h1>
      <p style={{
        fontSize: 17,
        color: 'var(--color-ink-mute)',
        lineHeight: 1.6,
        marginBottom: 36,
        fontWeight: 300,
      }}>
        Start your free blog in seconds. No ads, no tracking, no noise.
        Your blog lives at <strong style={{ color: 'var(--color-ink)', fontWeight: 400 }}>blog.sh/yourname</strong>
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 72 }}>
        <Link href="/signup" className="btn-primary" style={{ padding: '10px 22px', fontSize: 15 }}>
          Start your blog — it&apos;s free
        </Link>
        <Link href="/login" className="btn-ghost" style={{ padding: '10px 22px', fontSize: 15 }}>
          Sign in
        </Link>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 24,
        marginBottom: 72,
      }}>
        {[
          { title: 'Your own URL', desc: '/yourname — clean and memorable' },
          { title: 'Just write', desc: 'Distraction-free markdown editor with auto-save' },
          { title: 'Instant publish', desc: 'One click to go live. Always free.' },
        ].map(f => (
          <div key={f.title} style={{ borderTop: '1px solid var(--color-hairline)', paddingTop: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 400, color: 'var(--color-ink)', marginBottom: 6 }}>{f.title}</p>
            <p style={{ fontSize: 13, color: 'var(--color-ink-mute)', lineHeight: 1.5 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {recentBlogs.length > 0 && (
        <div>
          <p style={{ fontSize: 11, fontWeight: 400, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-ink-mute)', marginBottom: 16 }}>
            Recent blogs
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentBlogs.map(b => (
              <Link
                key={b.id}
                href={`/${b.username}`}
                style={{ fontSize: 14, color: 'var(--color-ink)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <span style={{ color: 'var(--color-primary)', fontWeight: 400 }}>/{b.username}</span>
                {b.blogTitle && <>
                  <span style={{ color: 'var(--color-hairline)' }}>·</span>
                  <span style={{ color: 'var(--color-ink-mute)' }}>{b.blogTitle}</span>
                </>}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
