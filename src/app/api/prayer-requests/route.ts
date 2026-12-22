import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Lightweight in-memory rate limit (per IP, 5 submissions / 10 minutes)
const rateMap = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (rateMap.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (prev.length >= MAX_PER_WINDOW) {
    rateMap.set(ip, prev);
    return true;
  }
  prev.push(now);
  rateMap.set(ip, prev);
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a few minutes before submitting again.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    // Honeypot spam trap: real users leave this hidden field blank
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Spam check failed.' }, { status: 400 });
    }

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const isPrivate = body.isPrivate !== false; // default true: never public

    if (message.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a prayer request of at least 10 characters.' },
        { status: 400 }
      );
    }
    if (message.length > 2000) {
      return NextResponse.json(
        { error: 'Prayer request must be under 2000 characters.' },
        { status: 400 }
      );
    }

    // Check honestly whether the Prisma PrayerRequest model/table is configured
    const prayerDelegate = (prisma as unknown as Record<string, unknown>).prayerRequest as
      | { create: (args: unknown) => Promise<{ id: number }> }
      | undefined;

    if (!prayerDelegate || typeof prayerDelegate.create !== 'function') {
      return NextResponse.json(
        {
          error:
            'Prayer Request storage is not configured in the database yet. Your request was NOT saved. Please add model PrayerRequest to prisma/schema.prisma and run npx prisma db push (see PRAYER_REQUEST_SETUP.md).',
          setupRequired: true,
        },
        { status: 503 }
      );
    }

    const saved = await prayerDelegate.create({
      data: {
        name: name || null,
        message,
        isPrivate,
      },
    });

    return NextResponse.json(
      { ok: true, id: saved.id, message: 'Thank you. Your prayer request has been securely received.' },
      { status: 201 }
    );
  } catch (err) {
    console.error('PrayerRequest POST error:', err);
    return NextResponse.json(
      {
        error:
          'Could not save your prayer request because backend database storage is unavailable right now. Your request was NOT saved.',
        setupRequired: true,
      },
      { status: 503 }
    );
  }
}

export async function GET() {
  try {
    const authModule = await import('next-auth');
    const authOptionsModule = await import('@/lib/auth').catch(() => null);
    const session = authOptionsModule && 'authOptions' in authOptionsModule
      ? await authModule.getServerSession(authOptionsModule.authOptions as never)
      : await authModule.getServerSession();

    const role = (session as { user?: { role?: string } } | null)?.user?.role;
    if (!session || role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const prayerDelegate = (prisma as unknown as Record<string, unknown>).prayerRequest as
      | { findMany: (args: unknown) => Promise<unknown[]> }
      | undefined;

    if (!prayerDelegate || typeof prayerDelegate.findMany !== 'function') {
      return NextResponse.json(
        { error: 'PrayerRequest table is not configured yet. See PRAYER_REQUEST_SETUP.md.' },
        { status: 503 }
      );
    }

    const items = await prayerDelegate.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error('PrayerRequest GET error:', err);
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
}
