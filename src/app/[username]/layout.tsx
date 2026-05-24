import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import Link from 'next/link';
import LogoutButton from '@/components/layout/LogoutButton';

interface Props {
  children: React.ReactNode;
  params: Promise<{ username: string }>;
}

export default async function UserLayout({ children, params }: Props) {
  const { username } = await params;

  const ownerRows = await db.select().from(users).where(eq(users.username, username)).limit(1);
  if (!ownerRows[0]) notFound();
  const owner = ownerRows[0];

  const currentUser = await getCurrentUser();
  const isOwner = currentUser?.id === owner.id;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{
        borderBottom: '1px solid var(--color-hairline)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: 'var(--color-canvas)',
      }}>
        <div style={{
          maxWidth: 720,
          margin: '0 auto',
          padding: '0 24px',
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}>
          <Link
            href={`/${username}`}
            style={{ fontSize: 15, fontWeight: 400, color: 'var(--color-ink)', textDecoration: 'none', letterSpacing: '-0.02em' }}
          >
            {owner.blogTitle || `${username}'s blog`}
          </Link>

          <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {isOwner ? (
              <>
                <Link
                  href={`/${username}/drafts`}
                  className="btn-ghost"
                  style={{ padding: '6px 12px', minHeight: 36, fontSize: 14, color: 'var(--color-ink-mute)' }}
                >
                  Drafts
                </Link>
                <Link
                  href={`/${username}/write`}
                  className="btn-primary"
                  style={{ padding: '6px 14px', minHeight: 36 }}
                >
                  Write
                </Link>
                <LogoutButton />
              </>
            ) : (
              <Link
                href="/login"
                className="btn-ghost"
                style={{ padding: '6px 12px', minHeight: 36, fontSize: 14, color: 'var(--color-ink-mute)' }}
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        {children}
      </main>

      <footer style={{ borderTop: '1px solid var(--color-hairline)', padding: '24px', textAlign: 'center' }}>
        <Link href="/" style={{ fontSize: 12, color: 'var(--color-ink-mute)', textDecoration: 'none' }}>
          Powered by Minimal Blog
        </Link>
      </footer>
    </div>
  );
}
