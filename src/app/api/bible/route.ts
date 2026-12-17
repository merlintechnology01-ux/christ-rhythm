import { NextResponse } from 'next/server';

const LANG_CODES: Record<string, string> = {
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

const WLDEH_VERSIONS: Record<string, string> = {
  Tamil: 'ta-irvtam',
  Telugu: 'te-irvtel',
  Malayalam: 'ml-irvmal',
  Hindi: 'hi-irvhin',
  Kannada: 'kn-irvkan',
  Bengali: 'bn-irvben',
  Marathi: 'mr-irvmar',
  Odia: 'or-irvori',
  Assamese: 'as-irvasm',
};

async function translateVerses(
  verses: { verse: number; text: string }[],
  targetLang: string
): Promise<{ verse: number; text: string }[]> {
  const tl = LANG_CODES[targetLang];
  if (!tl || tl === 'en' || verses.length === 0) return verses;

  // Batch into chunks of ~20 verses so URL stays short and fast
  const chunkSize = 20;
  const out: { verse: number; text: string }[] = [];

  for (let i = 0; i < verses.length; i += chunkSize) {
    const chunk = verses.slice(i, i + chunkSize);
    const joined = chunk.map((v) => v.text.replace(/\s+/g, ' ').trim()).join('\n');
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
        tl
      )}&dt=t&q=${encodeURIComponent(joined)}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        next: { revalidate: 86400 },
      });
      if (res.ok) {
        const data = await res.json();
        const translatedJoined = Array.isArray(data?.[0])
          ? data[0].map((seg: any) => seg?.[0] || '').join('')
          : '';
        const lines = translatedJoined.split('\n');
        chunk.forEach((v, idx) => {
          out.push({
            verse: v.verse,
            text: (lines[idx] || v.text).trim(),
          });
        });
      } else {
        out.push(...chunk);
      }
    } catch {
      out.push(...chunk);
    }
  }

  return out;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const book = searchParams.get('book') || 'Genesis';
  const chapter = Number(searchParams.get('chapter') || 1);
  const lang = searchParams.get('lang') || 'Tamil';

  // 1. Try native regional Bible JSON from wldeh/bible-api when non-English
  const version = WLDEH_VERSIONS[lang];
  if (version) {
    try {
      const slug = book.toLowerCase().replace(/\s+/g, '');
      const wldehUrl = `https://cdn.jsdelivr.net/gh/wldeh/bible-api/bibles/${version}/books/${slug}/chapters/${chapter}.json`;
      const res = await fetch(wldehUrl, { next: { revalidate: 86400 } });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.data) && data.data.length > 0) {
          const verses = data.data.map((v: any) => ({
            verse: Number(v.verse),
            text: String(v.text || '').trim(),
          }));
          return NextResponse.json({ book, chapter, lang, source: version, verses });
        }
      }
    } catch {
      // fall through to bible-api + translate
    }
  }

  // 2. Fetch English KJV from bible-api.com and translate if non-English
  try {
    const res = await fetch(
      `https://bible-api.com/${encodeURIComponent(book)}+${chapter}?translation=kjv`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) {
      return NextResponse.json({ book, chapter, lang, verses: [] });
    }
    const data = await res.json();
    const rawVerses: { verse: number; text: string }[] = Array.isArray(data?.verses)
      ? data.verses.map((v: any) => ({
          verse: Number(v.verse),
          text: String(v.text || '').trim(),
        }))
      : [];

    const verses =
      lang === 'English' ? rawVerses : await translateVerses(rawVerses, lang);

    return NextResponse.json({ book, chapter, lang, source: 'kjv', verses });
  } catch (err) {
    console.error('Bible API error:', err);
    return NextResponse.json({ book, chapter, lang, verses: [] }, { status: 500 });
  }
}
