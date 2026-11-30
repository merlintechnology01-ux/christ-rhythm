import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { songId, songTitle, userName, userEmail, message } = await req.json();
    if (!songTitle || !message) {
      return NextResponse.json({ error: 'Song title and correction message are required' }, { status: 400 });
    }
    const item = await prisma.correction.create({
      data: {
        songId: songId ? Number(songId) : null,
        songTitle,
        userName: userName || null,
        userEmail: userEmail || null,
        message,
        status: 'PENDING',
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit correction' }, { status: 500 });
  }
}
