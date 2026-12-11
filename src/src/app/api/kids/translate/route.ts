import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const LANG_CODE_MAP: Record<string, string> = {
  Tamil: 'ta',
  English: 'en',
  Malayalam: 'ml',
  Telugu: 'te',
  Hindi: 'hi',
};

async function ensureTranslationTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS kids_translations (
      cache_key TEXT PRIMARY KEY,
      target_lang TEXT NOT NULL,
      source_text TEXT NOT NULL,
      translated_text TEXT NOT NULL,
      updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

function makeCacheKey(targetCode: string, text: string): string {
  // Deterministic compact key
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${targetCode}:${text.length}:${(h >>> 0).toString(36)}:${text.slice(0, 48)}`;
}

async function googleTranslateParagraph(text: string, targetCode: string): Promise<string> {
  if (!text.trim() || targetCode === 'en') return text;

  // Use POST with form body so long multi-paragraph Bible stories never hit URL length limits (HTTP 414)
  try {
    const body = new URLSearchParams({
      client: 'gtx',
      sl: 'en',
      tl: targetCode,
      dt: 't',
      q: text,
    });
    const res = await fetch('https://translate.googleapis.com/translate_a/single', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': 'Mozilla/5.0',
      },
      body: body.toString(),
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const joined = data[0].map((seg: any) => seg?.[0] || '').join('');
        if (joined.trim() && joined.trim() !== text.trim()) {
          return joined;
        }
      }
    }
  } catch {
    // fall through to MyMemory
  }

  // Fallback: MyMemory free translation API (for shorter chunks <= 450 chars)
  if (text.length <= 450) {
    try {
      const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        text
      )}&langpair=en|${encodeURIComponent(targetCode)}`;
      const mmRes = await fetch(mmUrl, { cache: 'no-store' });
      if (mmRes.ok) {
        const mmData = await mmRes.json();
        const t = mmData?.responseData?.translatedText;
        if (t && typeof t === 'string' && t.trim() && t.trim() !== text.trim()) {
          return t;
        }
      }
    } catch {
      // ignore
    }
  }

  return text;
}

async function translateSingleItem(text: string, targetLang: string, targetCode: string): Promise<string> {
  if (!text.trim() || targetCode === 'en') return text;

  // Split multi-paragraph stories by double newline so each paragraph translates cleanly & preserves formatting
  if (text.includes('\n\n') && text.length > 500) {
    const paragraphs = text.split('\n\n');
    const translated = await Promise.all(
      paragraphs.map((p) => googleTranslateParagraph(p, targetCode))
    );
    const combined = translated.join('\n\n');
    if (combined.trim() && combined.trim() !== text.trim()) return combined;
  }

  // Try Gemini API if configured
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Translate the following Christian text naturally into ${targetLang}. Return ONLY the translated text without quotes or extra commentary:\n\n${text}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (gRes.ok) {
        const gData = await gRes.json();
        const raw = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw && raw.trim() && raw.trim() !== text.trim()) {
          return raw.trim();
        }
      }
    } catch {
      // fall through
    }
  }

  return googleTranslateParagraph(text, targetCode);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const targetLang = String(body.language || 'English');
    const targetCode = LANG_CODE_MAP[targetLang] || 'en';
    const texts: string[] = Array.isArray(body.texts)
      ? body.texts.map((t: any) => String(t ?? ''))
      : [];

    if (targetCode === 'en' || texts.length === 0) {
      return NextResponse.json({ translations: texts });
    }

    let dbReady = false;
    try {
      await ensureTranslationTable();
      dbReady = true;
    } catch {
      dbReady = false;
    }

    const keys = texts.map((t) => makeCacheKey(targetCode, t));
    const cachedMap: Record<string, string> = {};

    if (dbReady && keys.length > 0) {
      try {
        const rows = await prisma.$queryRawUnsafe<
          Array<{ cache_key: string; translated_text: string }>
        >(
          `SELECT cache_key, translated_text FROM kids_translations WHERE cache_key = ANY($1::text[]);`,
          keys
        );
        for (const r of rows) {
          if (r.translated_text && r.translated_text.trim()) {
            cachedMap[r.cache_key] = r.translated_text;
          }
        }
      } catch {
        // ignore cache read error
      }
    }

    const results: string[] = new Array(texts.length);
    const missingIndices: number[] = [];

    for (let i = 0; i < texts.length; i++) {
      const t = texts[i];
      const k = keys[i];
      if (!t.trim()) {
        results[i] = t;
      } else if (cachedMap[k] && cachedMap[k] !== t) {
        results[i] = cachedMap[k];
      } else {
        missingIndices.push(i);
      }
    }

    // Translate missing items in small parallel batches of 6
    for (let start = 0; start < missingIndices.length; start += 6) {
      const batch = missingIndices.slice(start, start + 6);
      const translatedBatch = await Promise.all(
        batch.map((idx) => translateSingleItem(texts[idx], targetLang, targetCode))
      );

      for (let j = 0; j < batch.length; j++) {
        const idx = batch[j];
        const orig = texts[idx];
        const tr = translatedBatch[j] || orig;
        results[idx] = tr;

        if (dbReady && tr.trim() && tr.trim() !== orig.trim()) {
          prisma
            .$executeRawUnsafe(
              `INSERT INTO kids_translations (cache_key, target_lang, source_text, translated_text, updated_at)
               VALUES ($1, $2, $3, $4, NOW())
               ON CONFLICT (cache_key) DO UPDATE SET translated_text = $4, updated_at = NOW();`,
              keys[idx],
              targetLang,
              orig,
              tr
            )
            .catch(() => {});
        }
      }
    }

    return NextResponse.json({ translations: results });
  } catch (err) {
    console.error('POST /api/kids/translate error:', err);
    return NextResponse.json({ translations: [] }, { status: 200 });
  }
}
