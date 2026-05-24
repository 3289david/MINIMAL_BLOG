'use client';

import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="btn-ghost"
      style={{ padding: '6px 12px', minHeight: 36, fontSize: 14, color: 'var(--color-ink-mute)' }}
    >
      Logout
    </button>
  );
}
