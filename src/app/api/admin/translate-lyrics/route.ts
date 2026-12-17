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
  Telugu: 'te',
  Malayalam: 'ml',
  Hindi: 'hi',
  Kannada: 'kn',
  Bengali: 'bn',
  Marathi: 'mr',
  Odia: 'or',
  Assamese: 'as',
};

async function translateLineMyMemory(line: string, sl: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    line
  )}&langpair=${encodeURIComponent(sl)}|en`;
  const res = await fetch(url, { headers: { 'User-Agent': 'ChristRhythm/1.0' } });
  if (!res.ok) return '';
  const data = await res.json();
  const translated = data?.responseData?.translatedText;
  if (typeof translated === 'string' && translated.trim() && !translated.includes('MYMEMORY WARNING')) {
    return translated.trim();
  }
  return '';
}

async function translateViaGoogleFree(text: string, sourceLang: string): Promise<string> {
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

  // Chunk into small groups of 12 lines to avoid URL length / rate errors
  const resultLines = [...lines];
  for (let start = 0; start < linesToTranslate.length; start += 12) {
    const chunk = linesToTranslate.slice(start, start + 12);
    const joined = chunk.join('\n');
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sl
    )}&tl=en&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) continue;
    const data = await res.json();
    if (!Array.isArray(data?.[0])) continue;
    const translatedJoined = data[0].map((seg: unknown) => (Array.isArray(seg) ? String(seg[0] || '') : '')).join('');
    const tLines = translatedJoined.split('\n');
    chunk.forEach((_, offset) => {
      const origIdx = nonEmptyIndices[start + offset];
      if (tLines[offset]) {
        resultLines[origIdx] = tLines[offset].trim();
      }
    });
  }

  const out = resultLines.join('\n').trim();
  return out === text.trim() ? '' : out;
}

async function translateViaMyMemory(text: string, sourceLang: string): Promise<string> {
  const sl = LANG_ISO[sourceLang] || 'ta';
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const out = await Promise.all(
    lines.map(async (line) => {
      if (!line.trim()) return '';
      try {
        const t = await translateLineMyMemory(line.trim(), sl);
        return t || line.trim();
      } catch {
        return line.trim();
      }
    })
  );
  const joined = out.join('\n').trim();
  return joined === text.trim() ? '' : joined;
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !['ADMIN', 'EDITOR'].includes((session.user as { role?: string })?.role || '')) {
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

    // 1. Try Gemini API if key is configured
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
        // fall through
      }
    }

    // 2. Fallback: MyMemory free translation (reliable on Vercel serverless IPs)
    if (!finalEnglish && detectedLang !== 'English') {
      try {
        finalEnglish = await translateViaMyMemory(primaryText, detectedLang);
      } catch {
        // fall through
      }
    }

    // 3. Fallback: Google free translate endpoint (chunked)
    if (!finalEnglish && detectedLang !== 'English') {
      try {
        finalEnglish = await translateViaGoogleFree(primaryText, detectedLang);
      } catch {
        englishNote = 'Auto-English translation temporarily unavailable.';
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
