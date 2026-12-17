import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const TAMIL_VOWELS: Record<string, string> = {
  'அ': 'a', 'ஆ': 'aa', 'இ': 'i', 'ஈ': 'ee', 'உ': 'u', 'ஊ': 'oo',
  'எ': 'e', 'ஏ': 'ae', 'ஐ': 'ai', 'ஒ': 'o', 'ஓ': 'oo', 'ஔ': 'au', 'ஃ': 'h',
};
const TAMIL_SIGNS: Record<string, string> = {
  'ா': 'aa', 'ி': 'i', 'ீ': 'ee', 'ு': 'u', 'ூ': 'oo',
  'ெ': 'e', 'ே': 'ae', 'ை': 'ai', 'ொ': 'o', 'ோ': 'oo', 'ௌ': 'au',
};
const TAMIL_CONS: Record<string, string> = {
  'க': 'k', 'ங': 'ng', 'ச': 'ch', 'ஞ': 'nj', 'ட': 't', 'ண': 'n',
  'த': 'th', 'ந': 'n', 'ப': 'p', 'ம': 'm', 'ய': 'y', 'ர': 'r',
  'ல': 'l', 'வ': 'v', 'ழ': 'zh', 'ள': 'l', 'ற': 'r', 'ன': 'n',
  'ஜ': 'j', 'ஷ': 'sh', 'ஸ': 's', 'ஹ': 'h', 'ஶ': 'sh',
};
const PULLI = '்';

function translitWord(word: string): string {
  const out: string[] = [];
  let i = 0;
  while (i < word.length) {
    const ch = word[i];
    if (TAMIL_VOWELS[ch]) {
      out.push(TAMIL_VOWELS[ch]);
      i++;
    } else if (TAMIL_CONS[ch]) {
      const base = TAMIL_CONS[ch];
      const next = word[i + 1];
      if (next === PULLI) {
        out.push(base);
        i += 2;
      } else if (next && TAMIL_SIGNS[next]) {
        out.push(base + TAMIL_SIGNS[next]);
        i += 2;
      } else {
        out.push(base + 'a');
        i++;
      }
    } else if (TAMIL_SIGNS[ch]) {
      out.push(TAMIL_SIGNS[ch]);
      i++;
    } else if (ch === PULLI) {
      i++;
    } else {
      out.push(ch);
      i++;
    }
  }
  return out.join('');
}

function translitText(text: string): string {
  return text
    .split(/\r?\n/)
    .map((ln) => {
      const converted = ln.split(' ').map(translitWord).join(' ');
      return converted ? converted.charAt(0).toUpperCase() + converted.slice(1) : '';
    })
    .join('\n');
}

function toTitleCase(s: string): string {
  return s
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function getLetter(text: string): string {
  const m = (text || '').trim().match(/[A-Za-z]/);
  return m ? m[0].toUpperCase() : '#';
}

function syncLetterTag(rawTags: string | null, letter: string): string {
  const cleaned = (rawTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t && !/^[A-Za-z#]$/.test(t));
  cleaned.push(letter);
  return cleaned.join(', ');
}

function buildStarterChords(source: string): string {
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
}

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const songs = await prisma.song.findMany({
      orderBy: { createdAt: 'desc' },
      take: 250,
    });

    let fixed = 0;
    for (const s of songs) {
      const updates: Record<string, string | null> = {};
      const baseLyrics = (s.tamilLyrics || s.lyrics || '').trim();
      const hasTamilInLyrics = /[\u0B80-\u0BFF]/.test(baseLyrics);

      // 1. Fill missing tanglishLyrics
      let tanglish = (s.tanglishLyrics || '').trim();
      if (!tanglish && baseLyrics && hasTamilInLyrics) {
        tanglish = translitText(baseLyrics);
        updates.tanglishLyrics = tanglish;
      }

      // 2. Convert Tamil-only title -> Tanglish title + keep tamilTitle
      const titleHasLatin = /[A-Za-z]/.test(s.title || '');
      let finalTitle = s.title || '';
      if (!titleHasLatin && finalTitle.trim()) {
        if (!s.tamilTitle) updates.tamilTitle = finalTitle.trim();
        const convertedTitle = toTitleCase(translitText(finalTitle));
        if (/[A-Za-z]/.test(convertedTitle)) {
          finalTitle = convertedTitle;
          updates.title = finalTitle;
        }
      }

      // 3. Ensure single A-Z letter tag is synced
      const letter = getLetter(finalTitle);
      const hasExactLetter = (s.tags || '')
        .split(',')
        .map((t) => t.trim())
        .includes(letter);
      if (!hasExactLetter) {
        updates.tags = syncLetterTag(s.tags || 'worship, praise', letter);
      }

      // 4. Fill missing chords starter sheet
      if (!s.chords || !s.chords.trim()) {
        const chordSrc = tanglish || s.englishLyrics || baseLyrics;
        if (chordSrc) {
          updates.chords = buildStarterChords(chordSrc);
        }
      }

      // 5. Fill missing tamilLyrics copy
      if (!s.tamilLyrics && s.lyrics && hasTamilInLyrics) {
        updates.tamilLyrics = s.lyrics;
      }

      // 6. Publish DRAFT songs so they appear on the public site
      const dataToUpdate: Record<string, any> = { ...updates };
      if (s.status !== 'PUBLISHED') {
        dataToUpdate.status = 'PUBLISHED';
        if (!s.publishedAt) dataToUpdate.publishedAt = new Date();
      }

      if (Object.keys(dataToUpdate).length > 0) {
        await prisma.song.update({
          where: { id: s.id },
          data: dataToUpdate,
        });
        fixed++;
        if (fixed >= 100) break;
      }
    }

    return NextResponse.json({ fixed, scanned: songs.length }, { status: 200 });
  } catch (err) {
    console.error('Autofix songs error:', err);
    return NextResponse.json({ error: 'Auto-fix failed' }, { status: 500 });
  }
}
