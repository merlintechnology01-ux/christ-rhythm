import { NextResponse } from 'next/server';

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

function detectSourceLang(text: string): string {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  if (/[\u0B00-\u0B7F]/.test(text)) return 'or';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  return 'en';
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
  const res = await fetch(`${url}?${params.toString()}`, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Google HTTP ${res.status}`);
  const data = await res.json();
  if (Array.isArray(data?.[0])) {
    return data[0].map((part: any) => (part && part[0] ? String(part[0]) : '')).join('').trim();
  }
  throw new Error('Unexpected response');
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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const targetLanguage = String(body?.targetLanguage || body?.language || 'Tamil');
    const tl = LANG_CODE[targetLanguage] || 'ta';
    const texts: string[] = Array.isArray(body?.texts)
      ? body.texts.map((t: any) => String(t || '').trim())
      : [];

    if (texts.length === 0) {
      return NextResponse.json({ translations: [] });
    }

    const results: string[] = [];
    for (const raw of texts) {
      if (!raw) {
        results.push('');
        continue;
      }
      const sl = detectSourceLang(raw);
      if (sl === tl) {
        results.push(raw);
        continue;
      }
      let out = raw;
      try {
        out = await googleTranslateSingle(raw, sl, tl);
      } catch {
        try {
          out = await myMemoryTranslate(raw, sl, tl);
        } catch {
          out = raw;
        }
      }
      results.push(out);
    }

    return NextResponse.json({ translations: results, langCode: tl });
  } catch (err) {
    console.error('POST /api/daily-manna/translate error:', err);
    return NextResponse.json({ translations: [] }, { status: 200 });
  }
}
