import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const LANG_CODE_MAP: Record<string, string> = {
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

function splitIntoChunks(text: string, maxLen = 170): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const sentences = (cleaned.match(/[^.!?।]+[.!?।]*/g) || [cleaned]).map((s) => s.trim()).filter(Boolean);
  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current + ' ' + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        // Hard-wrap very long sentences by word boundary
        const words = s.split(' ');
        let buf = '';
        for (const w of words) {
          if ((buf + ' ' + w).trim().length <= maxLen) {
            buf = (buf + ' ' + w).trim();
          } else {
            if (buf) chunks.push(buf);
            buf = w.slice(0, maxLen);
          }
        }
        current = buf;
      }
    }
  }
  if (current) chunks.push(current);

  // Support full storytelling up to 30 chunks (~5000 chars)
  return chunks.slice(0, 30);
}

async function fetchTtsChunk(text: string, tl: string): Promise<string | null> {
  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
      text
    )}&tl=${encodeURIComponent(tl)}&client=tw-ob`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Referer: 'https://translate.google.com/',
      },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    if (arr.byteLength < 100) return null;
    const b64 = Buffer.from(arr).toString('base64');
    return `data:audio/mpeg;base64,${b64}`;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = String(body?.text || '').trim();
    const language = String(body?.language || 'English');
    const tl = LANG_CODE_MAP[language] || 'en';

    if (!text) {
      return NextResponse.json({ chunks: [] });
    }

    const parts = splitIntoChunks(text);
    const audioUrls = await Promise.all(parts.map((p) => fetchTtsChunk(p, tl)));
    const valid = audioUrls.filter((u): u is string => Boolean(u));

    return NextResponse.json({ chunks: valid, langCode: tl });
  } catch (err) {
    console.error('POST /api/kids/tts error:', err);
    return NextResponse.json({ chunks: [] }, { status: 200 });
  }
}
