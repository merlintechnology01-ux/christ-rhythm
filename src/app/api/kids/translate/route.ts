import { NextResponse } from 'next/server';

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

const DELIM = '\n[[[SPLIT]]]\n';

async function googleTranslateText(text: string, targetCode: string): Promise<string> {
  if (!text.trim() || targetCode === 'en') return text;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
      targetCode
    )}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return text;
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      return data[0].map((seg: any) => seg?.[0] || '').join('') || text;
    }
    return text;
  } catch {
    return text;
  }
}

async function translateBatch(texts: string[], targetLang: string, targetCode: string): Promise<string[]> {
  if (texts.length === 0 || targetCode === 'en') return texts;

  // Try Gemini API first if configured
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const prompt = `Translate each item in this JSON array into natural ${targetLang}. Return ONLY a valid JSON array of strings of the exact same length (${texts.length}).\n\n${JSON.stringify(
        texts
      )}`;
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      if (gRes.ok) {
        const gData = await gRes.json();
        const raw = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length === texts.length) {
            return parsed.map((s: any, idx: number) => String(s || texts[idx]));
          }
        }
      }
    } catch {
      // fall through to Google Translate
    }
  }

  // Batched Google Translate using delimiter (1 HTTP request per 8 items)
  const joined = texts.join(DELIM);
  if (joined.length < 3500) {
    const translatedJoined = await googleTranslateText(joined, targetCode);
    const parts = translatedJoined.split(/\[\[\[SPLIT\]\]\]/i);
    if (parts.length === texts.length) {
      return parts.map((p, i) => p.trim() || texts[i]);
    }
  }

  // Fallback: translate individually in parallel (small batch)
  return Promise.all(texts.map((t) => googleTranslateText(t, targetCode)));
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

    const results: string[] = [];
    const chunkSize = 8;
    for (let i = 0; i < texts.length; i += chunkSize) {
      const chunk = texts.slice(i, i + chunkSize);
      const out = await translateBatch(chunk, targetLang, targetCode);
      results.push(...out);
    }

    return NextResponse.json({ translations: results });
  } catch (err) {
    console.error('POST /api/kids/translate error:', err);
    return NextResponse.json({ translations: [] }, { status: 200 });
  }
}
