import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  detectLanguageFromText,
  getTranslitLabel,
  interleaveLyrics,
  transliterateLyrics,
} from '@/lib/transliterate';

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
        } else {
          englishNote = 'Auto-English translation API returned an error; transliteration succeeded.';
        }
      } catch {
        englishNote = 'Auto-English translation request failed; transliteration succeeded.';
      }
    } else if (!finalEnglish && detectedLang !== 'English' && !apiKey) {
      englishNote = 'Add GEMINI_API_KEY in .env / Vercel for automatic English translation (or paste English in Box 5 and click Sync).';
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
