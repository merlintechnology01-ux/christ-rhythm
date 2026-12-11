import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const VISIBILITY_SECTIONS = [
  { key: 'songs', label: 'Songs', desc: 'All song lyrics pages & Songs dropdown in Header', adminHref: '/admin/songs' },
  { key: 'upload_song', label: 'Upload Song', desc: 'Song Upload feature visibility', adminHref: '/admin/songs/upload' },
  { key: 'ppt', label: 'PPT Builder', desc: 'PowerPoint Builder tool', adminHref: '/admin/ppt-builder' },
  { key: 'artists', label: 'Artists', desc: 'Featured Artists grid on Home & Artists pages', adminHref: '/admin/artists' },
  { key: 'categories', label: 'Categories', desc: 'Collections / Categories grid on Home Page', adminHref: '/admin/categories' },
  { key: 'praises', label: '1000 Praises', desc: '1000 Praises menu link & page', adminHref: '/admin/praises' },
  { key: 'daily_verses', label: 'Daily Verses (Daily Manna)', desc: 'Daily Manna menu link & verses', adminHref: '/admin/verses' },
  { key: 'quotes', label: 'Quotes Marquee', desc: 'Scrolling Bible quotes marquee on Home Page', adminHref: '/admin/quotes' },
  { key: 'bible', label: 'Bible & Daily Bible Plans', desc: 'Bible dropdown, 66 books & 365/90-day study plans', adminHref: '/admin/bible' },
  { key: 'quiz', label: 'Bible Quiz (Overall)', desc: 'Quiz dropdown in Header & /quiz page', adminHref: '/admin/quiz' },
  { key: 'quiz_children', label: "Children's Bible Quiz", desc: 'Children’s Bible Quiz section', adminHref: '/admin/quiz' },
  { key: 'quiz_adult', label: 'Adult Bible Quiz', desc: 'Adult Bible Quiz section', adminHref: '/admin/quiz' },
  { key: 'kids', label: 'Christ Kids', desc: 'Christ Kids dropdown in Header & /kids zone', adminHref: '/admin/kids' },
] as const;

export const VISIBILITY_KEYS = VISIBILITY_SECTIONS.map((s) => s.key);

async function ensureVisibilityTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS site_visibility (
      section_key TEXT PRIMARY KEY,
      is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
      custom_label TEXT,
      custom_desc TEXT,
      updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await prisma.$executeRawUnsafe(`
    ALTER TABLE site_visibility ADD COLUMN IF NOT EXISTS custom_label TEXT;
  `).catch(() => {});
  await prisma.$executeRawUnsafe(`
    ALTER TABLE site_visibility ADD COLUMN IF NOT EXISTS custom_desc TEXT;
  `).catch(() => {});
}

async function readAllVisibility() {
  await ensureVisibilityTable();
  const rows = await prisma.$queryRawUnsafe<
    Array<{ section_key: string; is_hidden: boolean; custom_label: string | null; custom_desc: string | null }>
  >(`SELECT section_key, is_hidden, custom_label, custom_desc FROM site_visibility;`);

  const hidden: Record<string, boolean> = {};
  const meta: Record<string, { label: string; desc: string }> = {};

  for (const s of VISIBILITY_SECTIONS) {
    hidden[s.key] = false;
    meta[s.key] = { label: s.label, desc: s.desc };
  }
  for (const r of rows) {
    hidden[r.section_key] = Boolean(r.is_hidden);
    if (r.custom_label || r.custom_desc) {
      meta[r.section_key] = {
        label: r.custom_label || meta[r.section_key]?.label || r.section_key,
        desc: r.custom_desc || meta[r.section_key]?.desc || '',
      };
    }
  }
  return { hidden, meta };
}

function isAuthorized(session: any) {
  const role = String(session?.user?.role || '').toUpperCase();
  return Boolean(session?.user && (role === 'ADMIN' || role === 'EDITOR'));
}

export async function GET() {
  try {
    const data = await readAllVisibility();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (err) {
    console.error('GET /api/admin/visibility error:', err);
    return NextResponse.json(
      { hidden: {}, meta: {} },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!isAuthorized(session)) {
    return NextResponse.json(
      { error: 'Please log in as Admin to Publish or Hide sections.' },
      { status: 401 }
    );
  }

  try {
    await ensureVisibilityTable();
    const body = await req.json();

    if (body?.action === 'hide_all' || body?.action === 'release_all') {
      const val = body.action === 'hide_all';
      for (const k of VISIBILITY_KEYS) {
        await prisma.$executeRawUnsafe(
          `INSERT INTO site_visibility (section_key, is_hidden, updated_at) VALUES ($1, $2, NOW())
           ON CONFLICT (section_key) DO UPDATE SET is_hidden = $2, updated_at = NOW();`,
          k,
          val
        );
      }
      revalidatePath('/');
      const data = await readAllVisibility();
      return NextResponse.json(data);
    }

    const key = String(body.key || '').trim();
    if (!key) {
      return NextResponse.json({ error: 'key is required' }, { status: 400 });
    }

    if (body?.action === 'delete') {
      await prisma.$executeRawUnsafe(
        `DELETE FROM site_visibility WHERE section_key = $1;`,
        key
      );
      revalidatePath('/');
      const data = await readAllVisibility();
      return NextResponse.json(data);
    }

    if (body?.action === 'edit') {
      const customLabel = typeof body.label === 'string' ? body.label.trim() : null;
      const customDesc = typeof body.desc === 'string' ? body.desc.trim() : null;
      await prisma.$executeRawUnsafe(
        `INSERT INTO site_visibility (section_key, is_hidden, custom_label, custom_desc, updated_at)
         VALUES ($1, COALESCE((SELECT is_hidden FROM site_visibility WHERE section_key = $1), FALSE), $2, $3, NOW())
         ON CONFLICT (section_key) DO UPDATE SET custom_label = $2, custom_desc = $3, updated_at = NOW();`,
        key,
        customLabel,
        customDesc
      );
      const data = await readAllVisibility();
      return NextResponse.json(data);
    }

    const isHidden = Boolean(body.isHidden);
    await prisma.$executeRawUnsafe(
      `INSERT INTO site_visibility (section_key, is_hidden, updated_at) VALUES ($1, $2, NOW())
       ON CONFLICT (section_key) DO UPDATE SET is_hidden = $2, updated_at = NOW();`,
      key,
      isHidden
    );

    revalidatePath('/');
    const data = await readAllVisibility();
    return NextResponse.json(data);
  } catch (err) {
    console.error('POST /api/admin/visibility error:', err);
    return NextResponse.json({ error: 'Failed to update visibility' }, { status: 500 });
  }
}
