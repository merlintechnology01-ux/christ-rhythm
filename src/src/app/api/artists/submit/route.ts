import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid submission data.' }, { status: 400 });
    }
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Spam check failed.' }, { status: 400 });
    }

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
    const language = typeof body.language === 'string' ? body.language.trim().slice(0, 40) : '';
    const bio = typeof body.bio === 'string' ? body.bio.trim().slice(0, 2000) : '';
    const permissionConfirmed = body.permissionConfirmed === true;

    if (!name || !language) {
      return NextResponse.json({ error: 'Artist name and language are required.' }, { status: 400 });
    }
    if (!permissionConfirmed) {
      return NextResponse.json(
        { error: 'Please confirm you have permission to share any biography, links, or photo URL.' },
        { status: 400 }
      );
    }

    const delegate = (prisma as unknown as Record<string, unknown>).artistSubmission as
      | { create: (args: unknown) => Promise<{ id: number }> }
      | undefined;

    if (!delegate || typeof delegate.create !== 'function') {
      return NextResponse.json(
        {
          error:
            'Artist submission storage is not configured in the database yet. Your submission was NOT saved. Please add model ArtistSubmission to prisma/schema.prisma and run npx prisma db push.',
          setupRequired: true,
        },
        { status: 503 }
      );
    }

    const saved = await delegate.create({
      data: {
        name,
        language,
        bio: bio || null,
        youtubeUrl: typeof body.youtubeUrl === 'string' ? body.youtubeUrl.trim().slice(0, 300) || null : null,
        socialLinks: typeof body.socialLinks === 'string' ? body.socialLinks.trim().slice(0, 500) || null : null,
        photoUrl: typeof body.photoUrl === 'string' ? body.photoUrl.trim().slice(0, 300) || null : null,
      },
    });

    return NextResponse.json(
      { ok: true, id: saved.id, message: 'Artist profile submitted for admin review.' },
      { status: 201 }
    );
  } catch (err) {
    console.error('Artist submission POST error:', err);
    return NextResponse.json(
      { error: 'Database storage is unavailable right now. Your submission was NOT saved.' },
      { status: 503 }
    );
  }
}
