import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  detectLanguageFromText,
  getTranslitLabel,
  interleaveLyrics,
  transliterateLyrics,
} from '@/lib/transliterate';

function normalizeLyrics(raw?: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  const text = String(raw)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\\n/g, '\n')
    .trim();
  return text.length > 0 ? text : null;
}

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
      const title = s.title ? String(s.title).trim() : '';
      const primaryLyrics =
        normalizeLyrics(s.lyrics) ||
        normalizeLyrics(s.tamilLyrics) ||
        normalizeLyrics(s.englishLyrics) ||
        normalizeLyrics(s.tanglishLyrics) ||
        normalizeLyrics(s.tamilTanglishLyrics) ||
        normalizeLyrics(s.tamilEnglishLyrics);

      if (!title || !primaryLyrics) continue;

      const detectedLang =
        s.language && String(s.language).trim() !== ''
          ? String(s.language).trim()
          : detectLanguageFromText(primaryLyrics);
      const translitLabel = getTranslitLabel(detectedLang);

      const regionalLyrics = normalizeLyrics(s.tamilLyrics) || (detectedLang !== 'English' ? primaryLyrics : null);
      const englishLyrics = normalizeLyrics(s.englishLyrics);

      let tanglishLyrics = normalizeLyrics(s.tanglishLyrics);
      if (!tanglishLyrics && regionalLyrics && detectedLang !== 'English') {
        tanglishLyrics = transliterateLyrics(regionalLyrics, detectedLang);
      }

      let tamilTanglishLyrics = normalizeLyrics(s.tamilTanglishLyrics);
      if (!tamilTanglishLyrics && regionalLyrics && tanglishLyrics) {
        tamilTanglishLyrics = interleaveLyrics(regionalLyrics, tanglishLyrics);
      }

      let tamilEnglishLyrics = normalizeLyrics(s.tamilEnglishLyrics);
      if (!tamilEnglishLyrics && regionalLyrics && englishLyrics) {
        tamilEnglishLyrics = interleaveLyrics(regionalLyrics, englishLyrics);
      }

      const activeTypes: string[] = [];
      if (regionalLyrics) activeTypes.push(detectedLang);
      if (tanglishLyrics) activeTypes.push(translitLabel);
      if (tamilTanglishLyrics) activeTypes.push(`${detectedLang} + ${translitLabel}`);
      if (tamilEnglishLyrics) activeTypes.push(`${detectedLang} + English`);
      if (englishLyrics) activeTypes.push('English');

      const rawSlug = s.slug ? String(s.slug).trim() : '';
      const baseSlug = (rawSlug || title).toLowerCase().replace(/[^\w -]+/g, '').trim().replace(/ +/g, '-');
      const slug = rawSlug ? `${baseSlug}-${i}` : `${baseSlug || 'song'}-${Date.now().toString().slice(-4)}-${i}`;

      let categoryId: number | null = null;
      if (s.category) {
        const catName = String(s.category).trim();
        const catSlug = catName.toLowerCase().replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-');
        const cat = await prisma.category.upsert({
          where: { slug: catSlug },
          update: {},
          create: { name: catName, slug: catSlug },
        });
        categoryId = cat.id;
      }

      let artistId: number | null = null;
      if (s.artist || s.artistName) {
        const artName = String(s.artist || s.artistName).trim();
        const artSlug = artName.toLowerCase().replace(/[^\w ]+/g, '').trim().replace(/ +/g, '-');
        const art = await prisma.artist.upsert({
          where: { slug: artSlug },
          update: {},
          create: { name: artName, slug: artSlug },
        });
        artistId = art.id;
      }

      const status = String(s.status || 'PUBLISHED').toUpperCase() === 'DRAFT' ? 'DRAFT' : 'PUBLISHED';

      await prisma.song.create({
        data: {
          title,
          tamilTitle: s.tamilTitle ? String(s.tamilTitle).trim() : null,
          slug,
          lyrics: primaryLyrics,
          tamilLyrics: regionalLyrics,
          tanglishLyrics,
          tamilTanglishLyrics,
          tamilEnglishLyrics,
          englishLyrics,
          chords: normalizeLyrics(s.chords),
          tags: s.tags ? String(s.tags).trim() : null,
          seoTitle: s.seoTitle ? String(s.seoTitle).trim() : null,
          seoDescription: s.seoDescription ? String(s.seoDescription).trim() : null,
          seoKeywords: s.seoKeywords ? String(s.seoKeywords).trim() : null,
          duration: s.duration ? String(s.duration).trim() : '4:30',
          language: detectedLang,
          languageTypes: s.languageTypes ? String(s.languageTypes).trim() : activeTypes.join(','),
          section: s.section ? String(s.section).trim() : 'Recent',
          categoryId,
          artistId,
          status,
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
