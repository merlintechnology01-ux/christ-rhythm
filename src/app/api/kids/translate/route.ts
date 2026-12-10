import { NextResponse } from 'next/server';

const LANG_CODE_MAP: Record<string, string> = {
  Tamil: 'ta',
  English: 'en',
  Malayalam: 'ml',
  Telugu: 'te',
  Hindi: 'hi',
};

async function translateSingle(text: string, targetCode: string): Promise<string> {
  if (!text.trim() || targetCode === 'en') return text;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
      targetCode
    )}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, { next: { revalidate: 86400 } });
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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const targetLang = String(body.language || 'English');
    const targetCode = LANG_CODE_MAP[targetLang] || 'en';
    const texts: string[] = Array.isArray(body.texts) ? body.texts.map((t: any) => String(t ?? '')) : [];

    if (targetCode === 'en' || texts.length === 0) {
      return NextResponse.json({ translations: texts });
    }

    // Batch translate in parallel with concurrency limit of 8
    const results = new Array<string>(texts.length);
    const batchSize = 8;
    for (let i = 0; i < texts.length; i += batchSize) {
      const slice = texts.slice(i, i + batchSize);
      const translated = await Promise.all(slice.map((t) => translateSingle(t, targetCode)));
      for (let j = 0; j < translated.length; j++) {
        results[i + j] = translated[j];
      }
    }

    return NextResponse.json({ translations: results });
  } catch (err) {
    console.error('POST /api/kids/translate error:', err);
    return NextResponse.json({ translations: [] }, { status: 200 });
  }
}
