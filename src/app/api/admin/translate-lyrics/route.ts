import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  detectLanguageFromText,
  getTranslitLabel,
  interleaveLyrics,
  transliterateLyrics,
} from '@/lib/transliterate';

const LANG_ISO: Record<string, string> = {
  Tamil: 'ta',
  Malayalam: 'ml',
  Hindi: 'hi',
  Telugu: 'te',
};

async function translateViaFreeEndpoint(text: string, sourceLang: string): Promise<string> {
  const sl = LANG_ISO[sourceLang] || 'auto';
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const nonEmptyIndices: number[] = [];
  const linesToTranslate: string[] = [];

  lines.forEach((line, idx) => {
    if (line.trim()) {
      nonEmptyIndices.push(idx);
      linesToTranslate.push(line.trim());
    }
  });

  if (linesToTranslate.length === 0) return '';

  const joined = linesToTranslate.join('\n');
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
    sl
  )}&tl=en&dt=t&q=${encodeURIComponent(joined)}`;

  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  if (!res.ok) return '';

  const data = await res.json();
  if (!Array.isArray(data?.[0])) return '';

  const translatedJoined = data[0].map((seg: any) => seg?.[0] || '').join('');
  const translatedLines = translatedJoined.split('\n');

  const resultLines = [...lines];
  nonEmptyIndices.forEach((origIdx, i) => {
    resultLines[origIdx] = (translatedLines[i] || '').trim();
  });

  return resultLines.join('\n').trim();
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as any)?.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { text, language, englishText } = await req.json();
    const primaryText = String(text ?? '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .trim();

    if (!primaryText) {
      return NextResponse.json({ error: 'Please paste lyrics in the first box first.' }, { status: 400 });
    }

    const detectedLang =
      language && language !== 'English' ? language : detectLanguageFromText(primaryText);
    const translitLabel = getTranslitLabel(detectedLang);
    const transliterated = transliterateLyrics(primaryText, detectedLang);
    const bilingualTranslit = interleaveLyrics(primaryText, transliterated);

    let finalEnglish = String(englishText ?? '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .trim();
    let englishNote = '';

    const apiKey = process.env.GEMINI_API_KEY;
    if (!finalEnglish && apiKey && detectedLang !== 'English') {
      try {
        const prompt = `Translate the following ${detectedLang} Christian worship song lyrics into natural, poetic English.
Rules:
- Keep the exact same number of lines and blank-line stanza breaks.
- Output ONLY the translated English lyrics, with no headings, no markdown, and no commentary.

Lyrics:
${primaryText}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.2 },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateText && typeof candidateText === 'string') {
            finalEnglish = candidateText.trim();
          }
        }
      } catch {
        // fall through to free endpoint
      }
    }

    if (!finalEnglish && detectedLang !== 'English') {
      try {
        finalEnglish = await translateViaFreeEndpoint(primaryText, detectedLang);
      } catch {
        englishNote = 'Auto-English translation unavailable; transliteration succeeded.';
      }
    }

    const bilingualEnglish = finalEnglish ? interleaveLyrics(primaryText, finalEnglish) : '';

    return NextResponse.json({
      language: detectedLang,
      translitLabel,
      transliterated,
      bilingualTranslit,
      english: finalEnglish,
      bilingualEnglish,
      englishNote,
    });
  } catch (err) {
    console.error('Translate lyrics error:', err);
    return NextResponse.json({ error: 'Failed to generate variants' }, { status: 500 });
  }
}
