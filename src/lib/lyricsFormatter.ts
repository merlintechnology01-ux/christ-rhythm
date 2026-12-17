/**
 * Multilingual Christian Worship Lyrics Cleaner & Spell Checker
 * Supports: Tamil, English, Malayalam, Telugu, Hindi, Kannada
 *
 * - Keeps normal dashes (- and —) inside lyrics as requested!
 * - Removes unwanted stray symbols/characters (~ * _ | ^ ` @ # < > { } \ • · = emojis)
 * - Removes number sequences (1 2 3 4, -1 2 3, -1 4 3, 1., 2., 3.)
 * - Removes structural section labels (பல்லவி, சரணம், சரணங்கள், Chorus, Verse, Stanza, Chords)
 * - Preserves real lyric words like "ஆராதனை", "துதி", "Worship", "Praise"
 * - Strong Tamil & English Christian worship spelling & vowel-sign/pulli fixes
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
  [/\b(amen)\b/g, 'Amen'],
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
  [/\b(gracefull)\b/gi, 'graceful'],
  [/\b(wonderfull)\b/gi, 'wonderful'],
  [/\b(faithfull)\b/gi, 'faithful'],
  [/\b(powerfull)\b/gi, 'powerful'],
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
  [/உமக்கா(?![\s,.;:!?-]|$)(?=க)/g, 'உமக்காக'],
  [/எனக்கா(?![\s,.;:!?-]|$)(?=க)/g, 'எனக்காக'],
  [/ஏசுவே/g, 'இயேசுவே'],
  [/ஏசு/g, 'இயேசு'],
  [/ஜெபிபேன்/g, 'ஜெபிப்பேன்'],
  [/துதிபேன்/g, 'துதிப்பேன்'],
  [/போற்றுவன்(?![்])/g, 'போற்றுவேன்'],
  [/நேசிபேன்/g, 'நேசிப்பேன்'],
  [/வாழ்நாள்ளெல்லாம்/g, 'வாழ்நாளெல்லாம்'],
  [/கிரிபை|கிருபைக(?![்])/g, 'கிருபை'],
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

// Structural labels ONLY (never real lyric words like ஆராதனை / துதி / Worship / Praise)
const STRUCT_LABELS =
  'pallavi|anupallavi|charanangal|charanam|saranangal|saranam|stanzas|stanza|verses|verse|choruses|chorus|pre[- ]?chorus|bridge|outro|intro|tag|refrain|chords?|repeat|music|interlude|bgm|பல்லவிகள்|பல்லவி|பல்லவீ|அனுபல்லவி|சரணங்கள்|சரனங்கள்|சரணம்|சரனம்|கார்ட்ஸ்|காட்ஸ்|கோரஸ்|പല്ലവി|അനുപല്ലവി|ചരണം|పల్లవి|అనుపల్లవి|చరణం|मुखड़ा|मुखडा|अंतरा|कोरस|ಪಲ್ಲವಿ|ಅನುಪಲ್ಲವಿ|ಚರಣ';

// Extra banner words ONLY removed when wrapped inside dashes (e.g. "--- ஆராதனை ---", "ஆராதனை — ஆராதனை")
const DASHED_ONLY_WORDS =
  'worship|praise|aaradhanai|aradhanai|aradhana|ஆராதனை|துதி|ആരാധന|ఆరాధన|आराधना|ಆರಾಧನೆ';

const WRAP_OPT = "[\\s\\-–—_=*~•·:.,;!?()\\[\\]{}<>|/#']*";
const WRAP = "[\\s\\-–—_=*~•·:.,;!?()\\[\\]{}<>|/#']+";

// Lines containing ONLY digits & punctuation/dashes (e.g. "1 2 3 4", "-1 2 3", "-1 4 3", "14421")
const NUMBERS_ONLY_LINE_RE = /^[\s\-–—_=*~•·:.,;!?()\[\]{}<>|/#\d]+$/;

// Dash-wrapped banner lines ONLY: "--- ஆராதனை ---", "ஆராதனை — ஆராதனை", "=== Worship ==="
const DASHED_BANNER_RE = new RegExp(
  `^(?:[\\s\\-–—_=*~•·]+(?:${DASHED_ONLY_WORDS})[\\s\\-–—_=*~•·]+|(?:${DASHED_ONLY_WORDS})\\s*[\\-–—_=*~•·]+\\s*(?:${DASHED_ONLY_WORDS})[\\s\\-–—_=*~•·]*)$`,
  'i'
);

// Inline bracketed/parenthesized structural labels or repeats: [சரணம் 1], (பல்லவி), [Chorus], (2x)
const INLINE_TAG_RE = new RegExp(
  `[\\[({]\\s*(?:${STRUCT_LABELS}|\\d{1,2}x?|x\\d{1,2})(?:\\s*(?:\\d+|[A-Z]))?\\s*[\\])}]`,
  'gi'
);

// Inline bracketed guitar chords: [G], [Am], [C#m7]
const INLINE_BRACKET_CHORD_RE =
  /\[(?:[A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d*(?:\/[A-G][#b]?)?)\]/g;

// Chord-only lines: C G Am F
const CHORD_ONLY_LINE_RE =
  /^\s*(?:[A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d*(?:\/[A-G][#b]?)?\s*){2,}$/;

// Standalone structural label line
const STANDALONE_LABEL_RE = new RegExp(
  `^${WRAP_OPT}(?:(?:${STRUCT_LABELS})(?:\\s*[-–—]?\\s*(?:\\d+|[A-Z]))?)(?:${WRAP}(?:(?:${STRUCT_LABELS})(?:\\s*[-–—]?\\s*(?:\\d+|[A-Z]))?|\\d+))*${WRAP_OPT}$`,
  'i'
);

// Leading structural label or number sequence (keeps normal lyric dashes `-` / `—` safe!)
const LEADING_LABEL_RE = new RegExp(
  `^(?:(?:${STRUCT_LABELS})(?:\\s*[-–—]?\\s*(?:\\d+|[A-Z]))?(?:\\s*[:.\\-–—=)]+\\s*|\\s+)|(?:[-–—]?\\d+(?:[.,:\\-–—)]+)?\\s+)+)`,
  'i'
);

// Trailing structural label or number sequence (keeps normal lyric dashes `-` / `—` safe!)
const TRAILING_LABEL_NUM_RE = new RegExp(
  `(?:\\s*[\\-–—_=*~]+\\s*(?:${STRUCT_LABELS}|${DASHED_ONLY_WORDS})(?:\\s*(?:\\d+|[A-Z]))?\\s*$|(?:\\s+[-–—]?\\d+(?:[.,:\\-–—)]+)?)+\\s*$)`,
  'i'
);

// Unwanted junk symbols/characters (NOTE: keeps normal '-' and '—' dashes!)
const UNWANTED_SYMBOLS_RE = /[~*_`^@#<>\\|•·=+§¶°¤¢£¥€©®™]/g;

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

  // 2. Remove inline bracketed guitar chords [G] [Am] & structural tags [சரணம் 1], (பல்லவி), (2x)
  text = text.replace(INLINE_BRACKET_CHORD_RE, () => {
    removedLabels += 1;
    return '';
  });
  text = text.replace(INLINE_TAG_RE, () => {
    removedLabels += 1;
    return '';
  });

  // 3. Apply Tamil, Indic & English spelling fixes
  const tamilRes = applyReplacements(text, TAMIL_FIXES);
  text = tamilRes.text;
  fixes += tamilRes.count;

  const indicRes = applyReplacements(text, INDIC_SIGN_FIXES);
  text = indicRes.text;
  fixes += indicRes.count;

  const engRes = applyReplacements(text, ENGLISH_FIXES);
  text = engRes.text;
  fixes += engRes.count;

  // 4. Line-by-line cleanup (preserves normal '-' and '—' dashes!)
  const cleanedLines: string[] = [];
  for (const rawLine of text.split('\n')) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (cleanedLines.length > 0 && cleanedLines[cleanedLines.length - 1] !== '') {
        cleanedLines.push('');
      }
      continue;
    }

    if (CHORD_ONLY_LINE_RE.test(trimmed)) {
      removedLabels += 1;
      continue;
    }

    // Remove "--- ஆராதனை ---", "ஆராதனை — ஆராதனை", "=== Worship ==="
    if (DASHED_BANNER_RE.test(trimmed)) {
      removedLabels += 1;
      continue;
    }

    // Remove standalone number sequences ("1 2 3 4", "-1 2 3", "-1 4 3", "14421") and pure symbol lines
    if (NUMBERS_ONLY_LINE_RE.test(trimmed)) {
      removedLabels += 1;
      continue;
    }

    // Remove standalone structural labels ("பல்லவி", "சரணங்கள்", "சரணம் 1", "Chorus")
    if (STANDALONE_LABEL_RE.test(trimmed)) {
      removedLabels += 1;
      continue;
    }

    // Strip leading/trailing labels & number sequences (KEEP normal dashes!)
    let line = trimmed;
    for (let pass = 0; pass < 4; pass++) {
      const prev = line;
      line = line
        .replace(LEADING_LABEL_RE, () => {
          removedLabels += 1;
          return '';
        })
        .replace(TRAILING_LABEL_NUM_RE, () => {
          removedLabels += 1;
          return '';
        })
        .trim();
      if (line === prev) break;
    }

    // Strip unwanted junk symbols while KEEPING normal '-' and '—' dashes
    if (UNWANTED_SYMBOLS_RE.test(line)) {
      line = line.replace(UNWANTED_SYMBOLS_RE, '');
      fixes += 1;
    }

    // Collapse excessive spacing & repeated punctuation
    line = line
      .replace(/[ \t]+/g, ' ')
      .replace(/\s+([,.;:!?])/g, '$1')
      .replace(/([,;:])([^\s\d"'\n])/g, '$1 $2')
      .replace(/,{2,}/g, ',')
      .replace(/!{2,}/g, '!')
      .trim();

    if (!line || NUMBERS_ONLY_LINE_RE.test(line) || STANDALONE_LABEL_RE.test(line) || DASHED_BANNER_RE.test(line)) {
      removedLabels += 1;
      continue;
    }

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
