import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq, or } from 'drizzle-orm';
import { hashPassword, createSession } from '@/lib/auth';
import { nanoid } from 'nanoid';

const RESERVED = new Set(['login', 'signup', 'api', 'tags', 'about', 'offline', 'write', 'drafts']);

export async function POST(req: NextRequest) {
  try {
    const { username, email, password, blogTitle } = await req.json();

    if (!username || !email || !password) {
      return NextResponse.json({ error: 'Username, email, and password are required' }, { status: 400 });
    }

    if (!/^[a-z0-9_-]{3,20}$/.test(username)) {
      return NextResponse.json({ error: 'Username must be 3–20 lowercase letters, numbers, - or _' }, { status: 400 });
    }

    if (RESERVED.has(username)) {
      return NextResponse.json({ error: 'That username is reserved' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const existing = await db.select({ id: users.id }).from(users)
      .where(or(eq(users.username, username), eq(users.email, email)))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ error: 'Username or email already taken' }, { status: 409 });
    }

    const id = nanoid(12);
    await db.insert(users).values({
      id,
      username,
      email,
      passwordHash: hashPassword(password),
      blogTitle: blogTitle || null,
      bio: null,
      createdAt: new Date().toISOString(),
    });

    const sessionId = await createSession(id);

    const res = NextResponse.json({ username }, { status: 201 });
    res.cookies.set('session', sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    console.error('signup error', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
