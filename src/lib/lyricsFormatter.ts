/**
 * Focused Lyrics Cleaner ("Fixed Error")
 * Strictly removes ONLY:
 * - Repeat counts & numbers: -1, -2, (1), (2), standalone 2 / 2, 2 / 1 2 3 4
 * - Dash-prefixed / dash-wrapped banners: "-- ஆராதனை", "--- ஆராதனை ---"
 * - Excess punctuation: "...", "..", "??", ",,", "!!", stray leading/trailing "." / "?"
 * - Singing cue / stage-direction lines: lines containing "பாடணும்", "பாடவும்", "மீண்டும் பாட", "repeat"
 * Keeps all real lyric words and line order completely untouched!
 */

const DASH_BANNER_RE =
  /^\s*[-–—_=*~]{1,}\s*(?:ஆராதனை|துதி|worship|praise|aaradhanai|aradhanai|பல்லவி|சரணம்|சரணங்கள்|அனுபல்லவி|chorus|verse|stanza|bridge|chords?)[\s\-–—_=*~]*$/i;

const CUE_LINE_RE =
  /(?:பாடணும்|பாடவும்|மீண்டும்\s*பாட|இதையே\s*பாட|திரும்பப்?\s*பாட|repeat\s*(?:again|\d+\s*times?)?|sing\s+again)/i;

const NUMBERS_ONLY_RE = /^[\s\-–—_=*~•·:.,;!?()\[\]{}\d]+$/;

export function cleanDashAndNumbers(raw: string): { formatted: string; removed: number } {
  if (!raw || !raw.trim()) return { formatted: '', removed: 0 };

  let removed = 0;
  const lines = raw.replace(/\r\n|\r/g, '\n').split('\n');
  const out: string[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      if (out.length > 0 && out[out.length - 1] !== '') out.push('');
      continue;
    }

    // 1. Drop dash-prefixed / dash-wrapped banners ("-- ஆராதனை", "--- ஆராதனை ---")
    if (DASH_BANNER_RE.test(trimmed)) {
      removed += 1;
      continue;
    }

    // 2. Drop singing-cue / instruction lines ("ஆசீர்வாதம் பாடணும்", "பாடவும்", "மீண்டும் பாட")
    if (CUE_LINE_RE.test(trimmed)) {
      removed += 1;
      continue;
    }

    // 3. Drop lines containing only numbers, dashes, parens, punctuation ("2", "2, 2", "-1", "(2)")
    if (NUMBERS_ONLY_RE.test(trimmed)) {
      removed += 1;
      continue;
    }

    let line = trimmed;

    // 4. Remove inline parenthesized repeat numbers: (1), (2), (3), (2x), (x2)
    line = line.replace(/\s*[(\[]\s*(?:\d{1,2}x?|x\d{1,2})\s*[)\]]/gi, () => {
      removed += 1;
      return '';
    });

    // 5. Remove dash + number sequences: "-1", "- 1", "-2", "- 2", "-1 2 3"
    line = line.replace(/\s*[-–—]+\s*\d+(?:[\s,.\-–—]+\d+)*/g, () => {
      removed += 1;
      return '';
    });

    // 6. Remove trailing bare numbers: " 2", " 2, 2", " 1"
    line = line.replace(/(?:\s+\d+(?:\s*,\s*\d+)*)+\s*$/g, () => {
      removed += 1;
      return '';
    });

    // 7. Remove trailing "-- ஆராதனை" banner fragment
    line = line.replace(/\s*[-–—]{2,}\s*(?:ஆராதனை|துதி|worship|praise)?\s*$/i, () => {
      removed += 1;
      return '';
    });

    // 8. Remove stray dash directly next to "யா" / "ya"
    line = line.replace(/(யா|ya)\s*[-–—]+/gi, (_, w) => {
      removed += 1;
      return w;
    });
    line = line.replace(/[-–—]+\s*(யா|ya)/gi, (_, w) => {
      removed += 1;
      return w;
    });

    // 9. Remove excess punctuation (.., ..., ??, !!, ,,) and stray trailing "." / "?" after spaces
    const beforePunct = line;
    line = line
      .replace(/\.{2,}/g, '')
      .replace(/\?{2,}/g, '')
      .replace(/!{2,}/g, '!')
      .replace(/,{2,}/g, ',')
      .replace(/\s+[.?]+$/g, '')
      .replace(/^\s*[.?]+\s*/g, '')
      .replace(/^[-–—]+\s*/, '')
      .replace(/\s*[-–—]+$/, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
    if (line !== beforePunct) removed += 1;

    if (!line || NUMBERS_ONLY_RE.test(line)) {
      removed += 1;
      continue;
    }

    out.push(line);
  }

  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return { formatted: out.join('\n'), removed };
}
