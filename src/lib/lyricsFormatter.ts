/**
 * Minimal Lyrics Dash & Number Cleaner
 * ONLY removes:
 * - Dash + number suffixes/tokens: "-1", "-2", "- 1", "- 2", "— 2", "– 1", etc.
 * - Trailing/leading stray dashes next to words (e.g. "யா -", "யா-", "- யா", "ya -", "ya-")
 * - Standalone dash-only or number-only lines
 * Keeps all actual lyric words and line order completely untouched!
 */

export function cleanDashAndNumbers(raw: string): { formatted: string; removed: number } {
  if (!raw || !raw.trim()) return { formatted: '', removed: 0 };

  let removed = 0;
  const lines = raw.replace(/\r\n|\r/g, '\n').split('\n');
  const out: string[] = [];

  for (const rawLine of lines) {
    const original = rawLine;
    let line = rawLine.trim();

    if (!line) {
      if (out.length > 0 && out[out.length - 1] !== '') out.push('');
      continue;
    }

    // 1. Remove dash + number tokens anywhere: "-1", "- 1", "-2", "- 2", "–2", "— 1"
    line = line.replace(/\s*[-–—]+\s*\d+(?:\s*[-–—]+\s*\d+)*/g, () => {
      removed += 1;
      return '';
    });

    // 2. Remove stray dash attached right next to "யா" / "ya" (e.g. "யா-", "யா -", "-யா", "ya-", "ya -")
    line = line.replace(/(யா|ya)\s*[-–—]+/gi, (_, w) => {
      removed += 1;
      return w;
    });
    line = line.replace(/[-–—]+\s*(யா|ya)/gi, (_, w) => {
      removed += 1;
      return w;
    });

    // 3. Remove any leftover leading/trailing stray dashes
    line = line
      .replace(/^[-–—]+\s*/, () => {
        removed += 1;
        return '';
      })
      .replace(/\s*[-–—]+$/, () => {
        removed += 1;
        return '';
      })
      .replace(/[ \t]{2,}/g, ' ')
      .trim();

    if (!line) {
      if (original.trim()) removed += 1;
      continue;
    }

    out.push(line);
  }

  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return { formatted: out.join('\n'), removed };
}
