import { NextResponse } from 'next/server';

export const revalidate = 86400;

// Verified Indian Revised Version (IRV) IDs from github.com/thiagobodruk/bible
const THIAGO_VERSIONS: Record<string, string> = {
  Tamil: 'ta_irvtam',
  Telugu: 'te_irvtel',
  Malayalam: 'ml_irvmal',
  Hindi: 'hi_irvhin',
  Kannada: 'kn_irvkan',
  Bengali: 'bn_irvben',
  Marathi: 'mr_irvmar',
  Odia: 'or_irvory',
  Assamese: 'as_irvasm',
};

// Canonical 66 Protestant Bible book names in exact array order (0..65)
const BOOK_ORDER = [
  'genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy',
  'joshua', 'judges', 'ruth', '1 samuel', '2 samuel',
  '1 kings', '2 kings', '1 chronicles', '2 chronicles', 'ezra',
  'nehemiah', 'esther', 'job', 'psalms', 'proverbs',
  'ecclesiastes', 'song of solomon', 'isaiah', 'jeremiah', 'lamentations',
  'ezekiel', 'daniel', 'hosea', 'joel', 'amos',
  'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk',
  'zephaniah', 'haggai', 'zechariah', 'malachi',
  'matthew', 'mark', 'luke', 'john', 'acts',
  'romans', '1 corinthians', '2 corinthians', 'galatians', 'ephesians',
  'philippians', 'colossians', '1 thessalonians', '2 thessalonians',
  '1 timothy', '2 timothy', 'titus', 'philemon', 'hebrews',
  'james', '1 peter', '2 peter', '1 john', '2 john',
  '3 john', 'jude', 'revelation',
];

const BOOK_ALIASES: Record<string, number> = {
  psalm: 18,
  'song of songs': 21,
  canticles: 21,
};

interface ThiagoBook {
  abbrev?: string;
  name?: string;
  chapters?: string[][];
}

// In-memory cache per serverless instance so subsequent chapters load instantly
const bibleCache = new Map<string, ThiagoBook[]>();

function getBookIndex(bookName: string): number {
  const norm = bookName.trim().toLowerCase().replace(/\s+/g, ' ');
  const exact = BOOK_ORDER.indexOf(norm);
  if (exact !== -1) return exact;
  if (norm in BOOK_ALIASES) return BOOK_ALIASES[norm];
  return BOOK_ORDER.findIndex((b) => b.replace(/\s+/g, '') === norm.replace(/\s+/g, ''));
}

async function fetchThiagoBible(versionId: string): Promise<ThiagoBook[] | null> {
  const cached = bibleCache.get(versionId);
  if (cached && cached.length >= 66) return cached;

  const urls = [
    `https://cdn.jsdelivr.net/gh/thiagobodruk/bible@master/json/${versionId}.json`,
    `https://raw.githubusercontent.com/thiagobodruk/bible/master/json/${versionId}.json`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, { next: { revalidate: 86400 } });
      if (!res.ok) continue;
      // Strip UTF-8 BOM (\uFEFF) if present before parsing JSON
      const rawText = (await res.text()).replace(/^\uFEFF/, '');
      const parsed = JSON.parse(rawText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        bibleCache.set(versionId, parsed);
        return parsed;
      }
    } catch (err) {
      console.error(`Bible fetch error (${url}):`, err);
    }
  }

  return null;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const book = (searchParams.get('book') || 'Genesis').trim();
  const chapter = Math.max(1, Number(searchParams.get('chapter') || 1));
  const lang = (searchParams.get('lang') || 'Tamil').trim();

  // 1. Native regional IRV Bible JSON (Tamil, Telugu, Malayalam, Hindi, Kannada, Bengali, Marathi, Odia, Assamese)
  const versionId = THIAGO_VERSIONS[lang];
  if (versionId) {
    const books = await fetchThiagoBible(versionId);
    const idx = getBookIndex(book);
    if (books && idx >= 0 && books[idx]?.chapters) {
      const chapterArr = books[idx].chapters?.[chapter - 1];
      if (Array.isArray(chapterArr) && chapterArr.length > 0) {
        const verses = chapterArr.map((text, i) => ({
          verse: i + 1,
          text: String(text || '').trim(),
        }));
        return NextResponse.json({
          book,
          chapter,
          lang,
          source: versionId,
          verses,
        });
      }
    }
  }

  // 2. English KJV (and emergency fallback only if CDN & GitHub Raw are both down)
  try {
    const res = await fetch(
      `https://bible-api.com/${encodeURIComponent(book)}+${chapter}?translation=kjv`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) {
      return NextResponse.json({ book, chapter, lang, source: 'none', verses: [] });
    }
    const data = await res.json();
    const verses = Array.isArray(data?.verses)
      ? data.verses.map((v: any) => ({
          verse: Number(v.verse),
          text: String(v.text || '').trim(),
        }))
      : [];

    return NextResponse.json({
      book,
      chapter,
      lang,
      source: lang === 'English' ? 'kjv' : 'kjv-fallback',
      fallback: lang !== 'English',
      verses,
    });
  } catch (err) {
    console.error('Bible API error:', err);
    return NextResponse.json({ book, chapter, lang, source: 'error', verses: [] }, { status: 500 });
  }
}
