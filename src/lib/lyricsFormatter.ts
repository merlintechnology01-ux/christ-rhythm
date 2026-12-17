/**
 * Multilingual Christian Worship Lyrics Cleaner & Spell Checker
 * Supports: Tamil, English, Malayalam, Telugu, Hindi, Kannada
 *
 * - Removes ALL dash/separator lines (---, —, ===, ***, ___)
 * - Removes dash-wrapped & repeated keyword headers (e.g. "--- ஆராதனை ---", "ஆராதனை — ஆராதனை",
 *   "சரணம்", "பல்லவி", "துதி", "கோரஸ்", "Worship", "Chorus", "Verse", "Stanza", "Chords")
 * - Removes ALL numbers (1., 2., 3., (1), (2), standalone 1 / 2 / 3)
 * - Collapses consecutive duplicate dash/keyword lines & stray dash separators
 * - Fixes vowel-sign/pulli spacing & common worship spelling mistakes (all 6 languages)
 * - Does NOT reorder stanzas
 */

export interface FormatLyricsResult {
  formatted: string;
  fixes: number;
  removedLabels: number;
  warnings: string[];
}

const ENGLISH_FIXES: [RegExp, string][] = [
  [/\b(halleluah|halleluia|halleluya|hallelujha|halleluyaa|halelujah|haleluya|haleluyah)\b/gi, 'Hallelujah'],
  [/\b(worshp|worsip|woship)\b/gi, 'worship'],
  [/\b(prase|praies)\b/gi, 'praise'],
  [/\b(thankyou)\b/gi, 'Thank you'],
  [/\b(forevr|forver)\b/gi, 'forever'],
  [/\b(everlastng)\b/gi, 'everlasting'],
  [/\b(almigty|almihgty)\b/gi, 'Almighty'],
  [/\b(savoir|saveior)\b/gi, 'Saviour'],
  [/\b(jesus)\b/g, 'Jesus'],
  [/\b(christ)\b/g, 'Christ'],
  [/\b(jehovah|jehova)\b/gi, 'Jehovah'],
  [/\b(emmanuel|emanuel)\b/gi, 'Emmanuel'],
  [/\b(hosana|hossana|hossanna)\b/gi, 'Hosanna'],
  [/\b(amen)\b/gi, 'Amen'],
  [/\b(lord)\b/g, 'Lord'],
  [/\b(god)\b/g, 'God'],
  [/\b(holy spirit)\b/gi, 'Holy Spirit'],
  [/\b(praise the lord)\b/gi, 'Praise the Lord'],
  [/\b(blessng|blesing)\b/gi, 'blessing'],
  [/\b(gracous)\b/gi, 'gracious'],
  [/\b(mercfiull|mercifull)\b/gi, 'merciful'],
  [/\b(glorius)\b/gi, 'glorious'],
  [/\b(heavan|heven)\b/gi, 'heaven'],
  [/\b(recieve)\b/gi, 'receive'],
  [/\b(beleive)\b/gi, 'believe'],
  [/\b(teh)\b/gi, 'the'],
  [/\b(wiht)\b/gi, 'with'],
  [/\b(yuo)\b/gi, 'you'],
];

const TAMIL_FIXES: [RegExp, string][] = [
  [/ஹல்லேலூயா|அல்லேலுய்யா|அல்லேலுயா|ஹல்லேலுயா/g, 'அல்லேலூயா'],
  [/ஸ்தோதரம்|ஸ்தோத்ரம்|ஸ்தோத்தரம்/g, 'ஸ்தோத்திரம்'],
  [/ஆராதிபேன்/g, 'ஆராதிப்பேன்'],
  [/நன்ரி/g, 'நன்றி'],
  [/ஆமேன(?![்])/g, 'ஆமேன்'],
  [/பாடுவன்(?![்])/g, 'பாடுவேன்'],
  [/கர்த்தர(?![்])/g, 'கர்த்தர்'],
  [/தேவன(?![்])/g, 'தேவன்'],
  [/இரட்சகர(?![்])/g, 'இரட்சகர்'],
  [/மகிமைக(?![்])/g, 'மகிமைக்'],
  [/உமக்கா(?![\s,.;:!?]|$)(?=க)/g, 'உமக்காக'],
  [/எனக்கா(?![\s,.;:!?]|$)(?=க)/g, 'எனக்காக'],
  [/்{2,}/g, '்'],
  [/ா{2,}/g, 'ா'],
  [/ி{2,}/g, 'ி'],
  [/ீ{2,}/g, 'ீ'],
  [/ு{2,}/g, 'ு'],
  [/ூ{2,}/g, 'ூ'],
  [/ெ{2,}/g, 'ெ'],
  [/ே{2,}/g, 'ே'],
  [/ை{2,}/g, 'ை'],
  [/\s+([ாிீுூெேைொோௌ்ௗ])/g, '$1'],
  [/([க-ஹ])்([ாிீுூெேைொோௌ])/g, '$1$2'],
  [/([க-ஹ])\u00A0+([ாிீுூெேைொோௌ்])/g, '$1$2'],
];

const INDIC_SIGN_FIXES: [RegExp, string][] = [
  [/്{2,}/g, '്'],
  [/ാ{2,}/g, 'ാ'],
  [/\s+([ാിീുൂൃെേൈൊോൌ്ൗ])/g, '$1'],
  [/([ക-ഹ])്([ാിീുൂൃെേൈൊോൌ])/g, '$1$2'],
  [/్{2,}/g, '్'],
  [/ా{2,}/g, 'ా'],
  [/\s+([ాిీుూృేైొోౌ్])/g, '$1'],
  [/्{2,}/g, '्'],
  [/ा{2,}/g, 'ा'],
  [/\s+([ािीुूृेैोौ्ंःँ])/g, '$1'],
  [/್{2,}/g, '್'],
  [/ಾ{2,}/g, 'ಾ'],
  [/\s+([ಾಿೀುೂೃೆೇೈೊೋೌ್])/g, '$1'],
];

// Keyword list stripped when standalone, repeated, or wrapped in dashes
const KEYWORD_GROUP =
  '(?:pallavi|anupallavi|charanam|stanza|verse|chorus|pre[- ]?chorus|bridge|outro|intro|tag|refrain|chords?|repeat|music|interlude|bgm|worship|praise|aaradhanai|aradhanai|aradhana|பல்லவி|அனுபல்லவி|சரணம்|ஆராதனை|துதி|கார்ட்ஸ்|காட்ஸ்|கோரஸ்|പല്ലവി|അനുപല്ലവി|ചരണം|ആരാധന|పల్లవి|అనుపల్లవి|చరణం|ఆరాధన|मुखड़ा|मुखडा|अंतरा|कोरस|आराधना|ಪಲ್ಲವಿ|ಅನುಪಲ್ಲವಿ|ಚರಣ|ಆರಾಧನೆ)';

// Pure separator / dash lines (---, —, ===, ***, ___, •••)
const SEPARATOR_ONLY_RE = /^[\s\-–—_=*~•·|\\/]+$/;

// Standalone label/keyword lines, including dash-wrapped ("--- ஆராதனை ---", "ஆராதனை - ஆராதனை", "சரணம் 1")
const STANDALONE_LABEL_RE = new RegExp(
  `^[\\s\\-–—_=*~•·:().,]*${KEYWORD_GROUP}(?:\\s*(?:\\d+|[A-Z]))?(?:[\\s\\-–—_=*~•·:().,]+${KEYWORD_GROUP}(?:\\s*(?:\\d+|[A-Z]))?)*[\\s\\-–—_=*~•·:().,]*$|^[\\s\\-–—_=*~•·()]*\\d{1,2}[.)]?[\\s\\-–—_=*~•·()]*$`,
  'i'
);

// Leading label/dash/number prefix on a lyric line (strip prefix, keep the lyric!)
const LEADING_LABEL_RE = new RegExp(
  `^(?:[\\s\\-–—_=*~•·]+|${KEYWORD_GROUP}\\s*(?:\\d+|[A-Z])?\\s*[:.\\-–—=)]+\\s*|\\(?\\d{1,2}\\)?[.)]\\s*)+`,
  'i'
);

// Trailing dash-wrapped keyword like "... --- ஆராதனை ---" or "... ---"
const TRAILING_LABEL_DASH_RE = new RegExp(
  `\\s*[\\-–—_=*~]{2,}\\s*(?:${KEYWORD_GROUP})?[\\s\\-–—_=*~]*$`,
  'i'
);

// Inline repeated dash-keyword chunks like "ஆராதனை --- ஆராதனை" or " --- --- "
const INLINE_DASH_SEP_RE = /\s*(?:[-–—_=*~]{2,})\s*/g;

const INLINE_BRACKET_CHORD_RE =
  /\[(?:[A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d*(?:\/[A-G][#b]?)?)\]/g;

const CHORD_ONLY_LINE_RE =
  /^\s*(?:[A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d*(?:\/[A-G][#b]?)?\s*){2,}$/;

function applyReplacements(
  input: string,
  rules: [RegExp, string][]
): { text: string; count: number } {
  let text = input;
  let count = 0;
  for (const [pattern, replacement] of rules) {
    const updated = text.replace(pattern, (match) => {
      if (match === replacement) return match;
      count += 1;
      return replacement;
    });
    text = updated;
  }
  return { text, count };
}

function findSpellWarnings(text: string): string[] {
  const warnings: string[] = [];
  const seen = new Set<string>();
  const lines = text.split('\n');

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    if (/(?:^|\s)[ாிீுூெேைொோௌ்ௗ]/.test(line)) {
      const msg = `Line ${lineNo}: detached Tamil vowel sign / pulli`;
      if (!seen.has(msg)) {
        seen.add(msg);
        warnings.push(msg);
      }
    }
    const suspiciousKa = line.match(/\S*(?:க்கா|க்க்)\b/g);
    if (suspiciousKa) {
      suspiciousKa.forEach((w) => {
        const msg = `Line ${lineNo}: check "க்"/"கா" in "${w}"`;
        if (!seen.has(msg) && warnings.length < 8) {
          seen.add(msg);
          warnings.push(msg);
        }
      });
    }
  });

  return warnings;
}

export function formatAndFixLyrics(raw: string, _lang = 'Tamil'): FormatLyricsResult {
  if (!raw || !raw.trim()) {
    return { formatted: '', fixes: 0, removedLabels: 0, warnings: [] };
  }

  let fixes = 0;
  let removedLabels = 0;
  let text = raw.normalize('NFC');

  // 1. Strip invisible zero-width / BOM / NBSP characters & normalize newlines
  const cleanedInvisible = text
    .replace(/\r\n|\r/g, '\n')
    .replace(/[\u200B\u200C\u200D\uFEFF\u2060]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
  if (cleanedInvisible !== text) {
    fixes += 1;
    text = cleanedInvisible;
  }

  // 2. Remove inline bracketed guitar chords [G] [Am]
  text = text.replace(INLINE_BRACKET_CHORD_RE, () => {
    removedLabels += 1;
    return '';
  });

  // 3. Apply Indic vowel-sign / pulli & Tamil typo fixes
  const tamilRes = applyReplacements(text, TAMIL_FIXES);
  text = tamilRes.text;
  fixes += tamilRes.count;

  const indicRes = applyReplacements(text, INDIC_SIGN_FIXES);
  text = indicRes.text;
  fixes += indicRes.count;

  // 4. Apply English worship spelling & capitalization fixes
  const engRes = applyReplacements(text, ENGLISH_FIXES);
  text = engRes.text;
  fixes += engRes.count;

  // 5. Line-by-line cleanup (remove dash lines, dash-wrapped keywords, repeated keywords, labels, numbers, chords)
  const cleanedLines: string[] = [];
  for (const rawLine of text.split('\n')) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (cleanedLines.length > 0 && cleanedLines[cleanedLines.length - 1] !== '') {
        cleanedLines.push('');
      }
      continue;
    }

    // Drop pure separator lines (---, ===, ***, ——)
    if (SEPARATOR_ONLY_RE.test(trimmed)) {
      removedLabels += 1;
      continue;
    }

    // Drop standalone labels, repeated dash keywords ("--- ஆராதனை ---", "ஆராதனை - ஆராதனை", "சரணம் 1"), chords
    if (STANDALONE_LABEL_RE.test(trimmed) || CHORD_ONLY_LINE_RE.test(trimmed)) {
      removedLabels += 1;
      continue;
    }

    // Strip leading & trailing labels/dashes/numbers
    let line = trimmed
      .replace(LEADING_LABEL_RE, () => {
        removedLabels += 1;
        return '';
      })
      .replace(TRAILING_LABEL_DASH_RE, () => {
        removedLabels += 1;
        return '';
      });

    // Replace inline multi-dash separators ("---", "——", "--") with single space
    if (INLINE_DASH_SEP_RE.test(line)) {
      line = line.replace(INLINE_DASH_SEP_RE, ' ');
      removedLabels += 1;
    }

    // Re-check if line became just a keyword after stripping dashes
    if (!line.trim() || STANDALONE_LABEL_RE.test(line.trim())) {
      removedLabels += 1;
      continue;
    }

    // Clean spacing & punctuation
    line = line
      .replace(/[ \t]+/g, ' ')
      .replace(/\s+([,.;:!?])/g, '$1')
      .replace(/([,;:])([^\s\d"'\n])/g, '$1 $2')
      .replace(/,{2,}/g, ',')
      .replace(/!{2,}/g, '!')
      .trim();

    if (!line) continue;
    if (line !== trimmed) fixes += 1;
    cleanedLines.push(line);
  }

  while (cleanedLines.length > 0 && cleanedLines[cleanedLines.length - 1] === '') {
    cleanedLines.pop();
  }

  const formatted = cleanedLines.join('\n');
  const warnings = findSpellWarnings(formatted);

  return { formatted, fixes, removedLabels, warnings };
}
