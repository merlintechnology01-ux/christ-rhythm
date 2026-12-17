import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const LANG_CODE: Record<string, string> = {
  Tamil: 'ta',
  English: 'en',
  Telugu: 'te',
  Malayalam: 'ml',
  Hindi: 'hi',
  Kannada: 'kn',
  Bengali: 'bn',
  Marathi: 'mr',
  Odia: 'or',
  Assamese: 'as',
};

const SCRIPT_RE: Record<string, RegExp> = {
  ta: /[\u0B80-\u0BFF]/,
  ml: /[\u0D00-\u0D7F]/,
  kn: /[\u0C80-\u0CFF]/,
  te: /[\u0C00-\u0C7F]/,
  hi: /[\u0900-\u097F]/,
  mr: /[\u0900-\u097F]/,
  bn: /[\u0980-\u09FF]/,
  as: /[\u0980-\u09FF]/,
  or: /[\u0B00-\u0B7F]/,
  en: /[A-Za-z]/,
};

function detectSourceLang(text: string): string {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  return 'en';
}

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

async function googleTranslateSingle(text: string, sl: string, tl: string): Promise<string> {
  const url = 'https://translate.googleapis.com/translate_a/single';
  const params = new URLSearchParams({
    client: 'gtx',
    sl,
    tl,
    dt: 't',
    q: text,
  });

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    body: params.toString(),
    cache: 'no-store',
  });

  if (!res.ok) throw new Error(`Google HTTP ${res.status}`);
  const data = await res.json();
  if (Array.isArray(data?.[0])) {
    return data[0].map((part: any) => (part && part[0] ? String(part[0]) : '')).join('').trim();
  }
  throw new Error('Unexpected Google response');
}

async function myMemoryTranslate(text: string, sl: string, tl: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    text
  )}&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(tl)}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = await res.json();
  const out = String(data?.responseData?.translatedText || '').trim();
  if (!out || out.includes('MYMEMORY WARNING')) throw new Error('MyMemory warning');
  return out;
}

async function translateBatchLines(lines: string[], sl: string, tl: string): Promise<string[]> {
  // Join with newline so Google Translate translates 15-20 praises in ONE fast HTTP call
  const joined = lines.join('\n');
  try {
    const out = await googleTranslateSingle(joined, sl, tl);
    const parts = out.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length === lines.length) return parts;
  } catch {
    // fall through to per-line translation
  }

  const outLines: string[] = [];
  for (const line of lines) {
    let result = line;
    try {
      result = await googleTranslateSingle(line, sl, tl);
    } catch {
      try {
        result = await myMemoryTranslate(line, sl, tl);
      } catch {
        result = line;
      }
    }
    outLines.push(result);
  }
  return outLines;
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
    const scriptCheck = SCRIPT_RE[tl];
    const results: string[] = new Array(texts.length).fill('');
    const missingIdx: number[] = [];

    for (let i = 0; i < texts.length; i++) {
      const t = texts[i];
      if (!t) {
        results[i] = '';
        continue;
      }
      // If text is already in the target script, return directly
      const sl = detectSourceLang(t);
      if (sl === tl) {
        results[i] = t;
        continue;
      }
      const key = `${tl}::${t.slice(0, 180)}`;
      try {
        const cached = await prisma.$queryRawUnsafe<Array<{ translated_text: string }>>(
          `SELECT translated_text FROM praise_translations WHERE cache_key = $1 LIMIT 1;`,
          key
        );
        const val = cached?.[0]?.translated_text;
        if (val && (!scriptCheck || scriptCheck.test(val))) {
          results[i] = val;
          continue;
        }
      } catch {
        // ignore cache error
      }
      missingIdx.push(i);
    }

    // Batch translate in groups of 15 lines (fast + avoids rate limits)
    const BATCH = 15;
    for (let i = 0; i < missingIdx.length; i += BATCH) {
      const idxSlice = missingIdx.slice(i, i + BATCH);
      const lineSlice = idxSlice.map((idx) => texts[idx]);
      const sl = detectSourceLang(lineSlice.join(' '));
      const translatedSlice = await translateBatchLines(lineSlice, sl, tl);

      for (let j = 0; j < idxSlice.length; j++) {
        const idx = idxSlice[j];
        const raw = texts[idx];
        const tr = translatedSlice[j] || raw;
        results[idx] = tr;

        // Only cache verified translations that contain the target script
        if (tr !== raw && (!scriptCheck || scriptCheck.test(tr))) {
          const key = `${tl}::${raw.slice(0, 180)}`;
          await prisma.$executeRawUnsafe(
            `INSERT INTO praise_translations (cache_key, target_lang, translated_text, updated_at)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (cache_key) DO UPDATE SET translated_text = $3, updated_at = NOW();`,
            key,
            tl,
            tr
          ).catch(() => {});
        }
      }
    }

    return NextResponse.json({ translations: results });
  } catch (err) {
    console.error('POST /api/praises/translate error:', err);
    return NextResponse.json({ translations: [] }, { status: 500 });
  }
}
