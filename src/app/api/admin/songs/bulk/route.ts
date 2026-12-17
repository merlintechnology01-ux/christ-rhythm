import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const cleanText = (v?: unknown): string | null => {
  if (v === null || v === undefined) return null;
  const s = String(v).replace(/<br\s*\/?>/gi, '\n').replace(/\\n/g, '\n').trim();
  return s.length > 0 ? s : null;
};

const getStartingLetter = (text: string): string => {
  const m = (text || '').trim().match(/[A-Za-z]/);
  return m ? m[0].toUpperCase() : '#';
};

const syncLetterTag = (rawTags: string | null, letter: string): string => {
  const cleaned = (rawTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t && !/^[A-Za-z#]$/.test(t));
  if (letter && /^[A-Za-z#]$/.test(letter)) {
    cleaned.push(letter);
  }
  return cleaned.length > 0 ? cleaned.join(', ') : letter;
};

const buildStarterChords = (source: string): string => {
  const header = 'Scale: C Major\nTempo: 4/4\nIntro: C   G   Am   F\n';
  const prog = ['C   G   Am   F', 'F   G   C', 'Am   F   C   G', 'F   G   Em   Am'];
  const blocks = source
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block, bIdx) =>
      block
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line, lIdx) => `${prog[(bIdx + lIdx) % prog.length]}\n${line}`)
        .join('\n')
    );
  return `${header}\n${blocks.join('\n\n')}`;
};

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { songs } = await req.json();
    if (!Array.isArray(songs) || songs.length === 0) {
      return NextResponse.json({ error: 'Provide a non-empty array of songs' }, { status: 400 });
    }

    const actor = session.user?.name || session.user?.email || 'Admin';
    let imported = 0;

    for (let i = 0; i < songs.length; i++) {
      const s = songs[i];
      const primaryLyrics =
        cleanText(s.tamilLyrics) ||
        cleanText(s.lyrics) ||
        cleanText(s.tanglishLyrics) ||
        cleanText(s.englishLyrics);

      if (!primaryLyrics) continue;

      const tanglishLyrics = cleanText(s.tanglishLyrics);
      const tamilTanglishLyrics = cleanText(s.tamilTanglishLyrics);
      const tamilEnglishLyrics = cleanText(s.tamilEnglishLyrics);
      const englishLyrics = cleanText(s.englishLyrics);

      const firstTanglish = tanglishLyrics
        ? tanglishLyrics.split(/\r?\n/).map((l) => l.trim()).find(Boolean) || ''
        : '';
      const rawTitle = cleanText(s.title) || firstTanglish || primaryLyrics.split(/\r?\n/)[0] || `Song ${i + 1}`;
      const hasLatin = /[A-Za-z]/.test(rawTitle);
      const finalTitle = hasLatin ? rawTitle : firstTanglish || rawTitle;
      const finalTamilTitle =
        cleanText(s.tamilTitle) || (!hasLatin ? rawTitle : null);

      const letter = getStartingLetter(finalTitle);
      const finalTags = syncLetterTag(cleanText(s.tags) || 'worship, praise', letter);

      const language = cleanText(s.language) || 'Tamil';
      const langTypesSet = new Set<string>([language]);
      if (tanglishLyrics) langTypesSet.add(language === 'Tamil' ? 'Tanglish' : `${language} (Roman)`);
      if (tamilTanglishLyrics) langTypesSet.add(`${language} + Tanglish`);
      if (tamilEnglishLyrics) langTypesSet.add(`${language} + English`);
      if (englishLyrics) langTypesSet.add('English');

      const baseSlug = finalTitle
        .toLowerCase()
        .replace(/[^\w ]+/g, '')
        .trim()
        .replace(/ +/g, '-');
      const slug = `${baseSlug || 'song'}-${Date.now().toString().slice(-4)}-${i}`;

      let categoryId: number | null = null;
      const catName = cleanText(s.category) || 'Worship';
      const catSlug = catName.toLowerCase().replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-');
      const cat = await prisma.category.upsert({
        where: { slug: catSlug || 'worship' },
        update: {},
        create: { name: catName, slug: catSlug || 'worship' },
      });
      categoryId = cat.id;

      let artistId: number | null = null;
      const artistName = cleanText(s.artistName) || cleanText(s.artist) || 'Christ Rhythm';
      const artSlug = artistName.toLowerCase().replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-');
      const art = await prisma.artist.upsert({
        where: { slug: artSlug || 'christ-rhythm' },
        update: {},
        create: { name: artistName, slug: artSlug || 'christ-rhythm' },
      });
      artistId = art.id;

      const finalChords =
        cleanText(s.chords) || buildStarterChords(tanglishLyrics || englishLyrics || primaryLyrics);

      const status = s.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED';

      await prisma.song.create({
        data: {
          title: finalTitle,
          tamilTitle: finalTamilTitle,
          slug,
          lyrics: primaryLyrics,
          tamilLyrics: cleanText(s.tamilLyrics) || primaryLyrics,
          tanglishLyrics,
          tamilTanglishLyrics,
          tamilEnglishLyrics,
          englishLyrics,
          languageTypes: Array.from(langTypesSet).join(','),
          chords: finalChords,
          tags: finalTags,
          duration: cleanText(s.duration) || '4:30',
          language,
          categoryId,
          artistId,
          status,
          section: cleanText(s.section) || 'Recent',
          publishedAt: status === 'PUBLISHED' ? new Date() : null,
          uploadedBy: actor,
          lastModifiedBy: actor,
        },
      });
      imported++;
    }

    return NextResponse.json({ imported }, { status: 201 });
  } catch (err) {
    console.error('Bulk import error:', err);
    return NextResponse.json({ error: 'Bulk import failed' }, { status: 500 });
  }
}
