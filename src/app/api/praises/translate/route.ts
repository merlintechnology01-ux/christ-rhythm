import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const LANG_CODE: Record<string, string> = {
  Tamil: 'ta',
  English: 'en',
  Malayalam: 'ml',
  Telugu: 'te',
  Hindi: 'hi',
};

async function ensureCacheTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS praise_translations (
      cache_key TEXT PRIMARY KEY,
      target_lang TEXT NOT NULL,
      translated_text TEXT NOT NULL,
      updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `).catch(() => {});
}

async function googleTranslate(text: string, tl: string): Promise<string> {
  const url = 'https://translate.googleapis.com/translate_a/single';
  const params = new URLSearchParams({
    client: 'gtx',
    sl: 'auto',
    tl,
    dt: 't',
    q: text,
  });

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: params.toString(),
    cache: 'no-store',
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (Array.isArray(data?.[0])) {
    return data[0].map((part: any) => (part && part[0] ? String(part[0]) : '')).join('');
  }
  return text;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const texts: string[] = Array.isArray(body?.texts)
      ? body.texts.map((t: any) => String(t || '').trim())
      : [];
    const targetLanguage = String(body?.targetLanguage || 'Tamil');
    const tl = LANG_CODE[targetLanguage] || 'ta';

    if (texts.length === 0) {
      return NextResponse.json({ translations: [] });
    }

    await ensureCacheTable();

    const results: string[] = new Array(texts.length).fill('');
    const missingIdx: number[] = [];

    for (let i = 0; i < texts.length; i++) {
      const t = texts[i];
      if (!t) {
        results[i] = '';
        continue;
      }
      const key = `${tl}::${t.slice(0, 180)}`;
      try {
        const cached = await prisma.$queryRawUnsafe<Array<{ translated_text: string }>>(
          `SELECT translated_text FROM praise_translations WHERE cache_key = $1 LIMIT 1;`,
          key
        );
        if (cached?.[0]?.translated_text) {
          results[i] = cached[0].translated_text;
          continue;
        }
      } catch {
        // ignore cache read error
      }
      missingIdx.push(i);
    }

    // Translate missing items in small parallel batches
    const BATCH = 6;
    for (let i = 0; i < missingIdx.length; i += BATCH) {
      const slice = missingIdx.slice(i, i + BATCH);
      await Promise.all(
        slice.map(async (idx) => {
          const raw = texts[idx];
          try {
            const tr = await googleTranslate(raw, tl);
            results[idx] = tr || raw;
            const key = `${tl}::${raw.slice(0, 180)}`;
            await prisma.$executeRawUnsafe(
              `INSERT INTO praise_translations (cache_key, target_lang, translated_text, updated_at)
               VALUES ($1, $2, $3, NOW())
               ON CONFLICT (cache_key) DO UPDATE SET translated_text = $3, updated_at = NOW();`,
              key,
              tl,
              results[idx]
            ).catch(() => {});
          } catch {
            results[idx] = raw;
          }
        })
      );
    }

    return NextResponse.json({ translations: results });
  } catch (err) {
    console.error('POST /api/praises/translate error:', err);
    return NextResponse.json({ translations: [] }, { status: 500 });
  }
}
