import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function isAuthorized(session: any) {
  const role = String(session?.user?.role || '').toUpperCase();
  return Boolean(session?.user && (role === 'ADMIN' || role === 'EDITOR'));
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!isAuthorized(session)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const rows = Array.isArray(body?.rows) ? body.rows : [];
    if (rows.length === 0) {
      return NextResponse.json({ error: 'No rows found in file' }, { status: 400 });
    }

    const maxRow = await prisma.praise.findFirst({ orderBy: { number: 'desc' } });
    let nextNum = maxRow ? maxRow.number + 1 : 1;

    const prepared: Array<{ number: number; title: string; tamilText: string | null; reference: string | null }> = [];
    const seenNums = new Set<number>();

    for (const raw of rows) {
      const title = String(
        raw.title || raw.Title || raw.praise || raw.Praise || raw.english || raw.English || ''
      ).trim();
      if (!title) continue;

      const tamilRaw = raw.tamilText ?? raw.tamil_text ?? raw.tamil ?? raw.Tamil ?? null;
      const tamilText = tamilRaw ? String(tamilRaw).trim() : null;

      const refRaw = raw.reference ?? raw.Reference ?? raw.ref ?? raw.Ref ?? null;
      const reference = refRaw ? String(refRaw).trim() || null : null;

      const parsedNum = Number(raw.number ?? raw.Number ?? raw.no ?? raw.No ?? raw['#']);
      let number = Number.isFinite(parsedNum) && parsedNum > 0 ? Math.floor(parsedNum) : nextNum++;
      while (seenNums.has(number)) {
        number = nextNum++;
      }
      seenNums.add(number);

      prepared.push({ number, title, tamilText, reference });
    }

    if (prepared.length === 0) {
      return NextResponse.json({ error: 'No valid praises found in file' }, { status: 400 });
    }

    // Batch upsert in chunks of 250 using parameterized SQL
    const CHUNK = 250;
    for (let i = 0; i < prepared.length; i += CHUNK) {
      const slice = prepared.slice(i, i + CHUNK);
      const valuesSql: string[] = [];
      const params: any[] = [];

      slice.forEach((item, idx) => {
        const base = idx * 4;
        valuesSql.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`);
        params.push(item.number, item.title, item.tamilText, item.reference);
      });

      await prisma.$executeRawUnsafe(
        `INSERT INTO praises (number, title, tamil_text, reference)
         VALUES ${valuesSql.join(', ')}
         ON CONFLICT (number) DO UPDATE SET
           title = EXCLUDED.title,
           tamil_text = EXCLUDED.tamil_text,
           reference = EXCLUDED.reference;`,
        ...params
      );
    }

    revalidatePath('/');
    revalidatePath('/praises');
    revalidatePath('/admin/praises');

    return NextResponse.json({ count: prepared.length });
  } catch (err) {
    console.error('POST /api/admin/praises/bulk error:', err);
    return NextResponse.json({ error: 'Failed to import praises' }, { status: 500 });
  }
}
