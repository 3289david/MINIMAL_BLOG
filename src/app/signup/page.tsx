'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [blogTitle, setBlogTitle] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, blogTitle }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Signup failed'); setLoading(false); return; }
      router.push(`/${data.username}`);
    } catch {
      setError('Something went wrong');
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <Link href="/" style={{ fontSize: 13, color: 'var(--color-ink-mute)', textDecoration: 'none', display: 'block', marginBottom: 32 }}>
          ← Minimal Blog
        </Link>

        <h1 style={{ fontSize: '1.5rem', fontWeight: 300, letterSpacing: '-0.03em', color: 'var(--color-ink)', marginBottom: 8 }}>
          Create your blog
        </h1>
        <p style={{ fontSize: 14, color: 'var(--color-ink-mute)', marginBottom: 32 }}>
          Your blog will live at <strong>blog.sh/username</strong>
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--color-ink-mute)', display: 'block', marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Username
            </label>
            <input
              className="input"
              type="text"
              placeholder="yourname"
              value={username}
              onChange={e => setUsername(e.target.value.toLowerCase())}
              required
              pattern="[a-z0-9_-]{3,20}"
              title="3–20 lowercase letters, numbers, - or _"
              style={{ width: '100%' }}
            />
            <p style={{ fontSize: 11, color: 'var(--color-ink-mute)', marginTop: 4 }}>
              3–20 characters: lowercase, numbers, - or _
            </p>
          </div>

          <div>
            <label style={{ fontSize: 12, color: 'var(--color-ink-mute)', display: 'block', marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Blog title <span style={{ opacity: 0.5 }}>(optional)</span>
            </label>
            <input
              className="input"
              type="text"
              placeholder="My thoughts on things"
              value={blogTitle}
              onChange={e => setBlogTitle(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, color: 'var(--color-ink-mute)', display: 'block', marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Email
            </label>
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, color: 'var(--color-ink-mute)', display: 'block', marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Password
            </label>
            <input
              className="input"
              type="password"
              placeholder="8+ characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={8}
              style={{ width: '100%' }}
            />
          </div>

          {error && (
            <p style={{ fontSize: 13, color: '#e53e3e', background: '#fff5f5', border: '1px solid #fed7d7', borderRadius: 6, padding: '8px 12px' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '10px', fontSize: 15, justifyContent: 'center' }}
          >
            {loading ? 'Creating your blog...' : 'Create blog'}
          </button>
        </form>

        <p style={{ marginTop: 24, fontSize: 13, color: 'var(--color-ink-mute)', textAlign: 'center' }}>
          Already have a blog?{' '}
          <Link href="/login" style={{ color: 'var(--color-ink)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
