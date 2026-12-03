export type SupportedLang = 'Tamil' | 'Malayalam' | 'Hindi' | 'Telugu' | 'English';

const TAMIL_VOWELS: Record<string, string> = {
  'அ': 'a', 'ஆ': 'aa', 'இ': 'i', 'ஈ': 'ee', 'உ': 'u', 'ஊ': 'oo',
  'எ': 'e', 'ஏ': 'ae', 'ஐ': 'ai', 'ஒ': 'o', 'ஓ': 'oo', 'ஔ': 'au',
};

const TAMIL_VOWEL_SIGNS: Record<string, string> = {
  'ா': 'aa', 'ி': 'i', 'ீ': 'ee', 'ு': 'u', 'ூ': 'oo',
  'ெ': 'e', 'ே': 'ae', 'ை': 'ai', 'ொ': 'o', 'ோ': 'oo', 'ௌ': 'au',
};

const TAMIL_CONSONANTS: Record<string, string> = {
  'க': 'k', 'ங': 'ng', 'ச': 'ch', 'ஞ': 'nj', 'ட': 't', 'ண': 'n',
  'த': 'th', 'ந': 'n', 'ப': 'p', 'ம': 'm', 'ய': 'y', 'ர': 'r',
  'ல': 'l', 'வ': 'v', 'ழ': 'zh', 'ள': 'l', 'ற': 'r', 'ன': 'n',
  'ஜ': 'j', 'ஷ': 'sh', 'ஸ': 's', 'ஹ': 'h',
};

const TAMIL_VOICED: Record<string, string> = {
  'க': 'g',
  'ச': 's',
  'ட': 'd',
  'த': 'dh',
  'ப': 'b',
};

const MALAYALAM_VOWELS: Record<string, string> = {
  'അ': 'a', 'ആ': 'aa', 'ഇ': 'i', 'ഈ': 'ee', 'ഉ': 'u', 'ഊ': 'oo',
  'ഋ': 'ri', 'എ': 'e', 'ഏ': 'ae', 'ഐ': 'ai', 'ഒ': 'o', 'ഓ': 'oo', 'ഔ': 'au',
};

const MALAYALAM_VOWEL_SIGNS: Record<string, string> = {
  'ാ': 'aa', 'ി': 'i', 'ീ': 'ee', 'ു': 'u', 'ൂ': 'oo',
  'ൃ': 'ri', 'െ': 'e', 'േ': 'ae', 'ൈ': 'ai', 'ൊ': 'o', 'ോ': 'oo', 'ൌ': 'au', 'ൗ': 'au',
};

const MALAYALAM_CONSONANTS: Record<string, string> = {
  'ക': 'k', 'ഖ': 'kh', 'ഗ': 'g', 'ഘ': 'gh', 'ങ': 'ng',
  'ച': 'ch', 'ഛ': 'chh', 'ജ': 'j', 'ഝ': 'jh', 'ഞ': 'nj',
  'ട': 't', 'ഠ': 'th', 'ഡ': 'd', 'ഢ': 'dh', 'ണ': 'n',
  'ത': 'th', 'ഥ': 'thh', 'ദ': 'd', 'ധ': 'dh', 'ന': 'n', 'ഩ': 'n',
  'പ': 'p', 'ഫ': 'ph', 'ബ': 'b', 'ഭ': 'bh', 'മ': 'm',
  'യ': 'y', 'ര': 'r', 'ല': 'l', 'വ': 'v', 'ശ': 'sh',
  'ഷ': 'sh', 'സ': 's', 'ഹ': 'h', 'ള': 'l', 'ഴ': 'zh', 'റ': 'r',
};

const MALAYALAM_CHILLU: Record<string, string> = {
  'ൺ': 'n', 'ൻ': 'n', 'ർ': 'r', 'ൽ': 'l', 'ൾ': 'l', 'ൿ': 'k',
};

const HINDI_VOWELS: Record<string, string> = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
  'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
};

const HINDI_VOWEL_SIGNS: Record<string, string> = {
  'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
};

const HINDI_CONSONANTS: Record<string, string> = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h',
  'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f',
};

const TELUGU_VOWELS: Record<string, string> = {
  'అ': 'a', 'ఆ': 'aa', 'ఇ': 'i', 'ఈ': 'ee', 'ఉ': 'u', 'ఊ': 'oo',
  'ఋ': 'ri', 'ఎ': 'e', 'ఏ': 'ae', 'ఐ': 'ai', 'ఒ': 'o', 'ఓ': 'oo', 'ఔ': 'au',
};

const TELUGU_VOWEL_SIGNS: Record<string, string> = {
  'ా': 'aa', 'ి': 'i', 'ీ': 'ee', 'ు': 'u', 'ూ': 'oo',
  'ృ': 'ri', 'ె': 'e', 'ే': 'ae', 'ై': 'ai', 'ొ': 'o', 'ో': 'oo', 'ౌ': 'au',
};

const TELUGU_CONSONANTS: Record<string, string> = {
  'క': 'k', 'ఖ': 'kh', 'గ': 'g', 'ఘ': 'gh', 'ఙ': 'ng',
  'చ': 'ch', 'ఛ': 'chh', 'జ': 'j', 'ఝ': 'jh', 'ఞ': 'ny',
  'ట': 't', 'ఠ': 'th', 'డ': 'd', 'ఢ': 'dh', 'ణ': 'n',
  'త': 'th', 'థ': 'thh', 'ద': 'd', 'ధ': 'dh', 'న': 'n',
  'ప': 'p', 'ఫ': 'ph', 'బ': 'b', 'భ': 'bh', 'మ': 'm',
  'య': 'y', 'ర': 'r', 'ల': 'l', 'వ': 'v', 'శ': 'sh',
  'ష': 'sh', 'స': 's', 'హ': 'h', 'ళ': 'l', 'ఱ': 'r',
};

export function detectLanguageFromText(text: string): SupportedLang {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'Malayalam';
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'Telugu';
  return 'English';
}

export function getTranslitLabel(lang: string): string {
  switch (lang) {
    case 'Malayalam': return 'Manglish';
    case 'Hindi': return 'Hindish';
    case 'Telugu': return 'Telugish';
    case 'Tamil':
    default:
      return 'Tanglish';
  }
}

export function getLanguageOptions(lang: string): string[] {
  const translit = getTranslitLabel(lang);
  return [lang, translit, `${lang} + ${translit}`, `${lang} + English`, 'English'];
}

function transliterateTamilWord(word: string): string {
  let out = '';
  const chars = Array.from(word);
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    const next = chars[i + 1];

    // Special ligature ஸ்ரீ
    if (word.slice(i).startsWith('ஸ்ரீ')) {
      out += 'sri';
      i += 4;
      continue;
    }

    // Special ligature க்ஷ
    if (ch === 'க' && next === '்' && chars[i + 2] === 'ஷ') {
      const after = chars[i + 3];
      if (after === '்') {
        out += 'ksh';
        i += 4;
      } else if (after && TAMIL_VOWEL_SIGNS[after]) {
        out += 'ksh' + TAMIL_VOWEL_SIGNS[after];
        i += 4;
      } else {
        out += 'ksha';
        i += 3;
      }
      continue;
    }

    if (ch === 'ஃ') {
      out += 'h';
      i++;
      continue;
    }

    if (TAMIL_VOWELS[ch]) {
      out += TAMIL_VOWELS[ch];
      i++;
      continue;
    }

    if (TAMIL_CONSONANTS[ch]) {
      let base = TAMIL_CONSONANTS[ch];
      // Contextual voicing in middle of word or after nasal
      const prev = i > 0 ? chars[i - 1] : '';
      const prev2 = i > 1 ? chars[i - 2] : '';
      const isWordStart = i === 0;
      const isDoubled = prev === '்' && prev2 === ch;
      const isAfterNasal =
        prev === '்' && ['ங', 'ஞ', 'ண', 'ந', 'ம', 'ன'].includes(prev2);

      if (!isWordStart && !isDoubled && TAMIL_VOICED[ch]) {
        if (isAfterNasal || (prev !== '்' && next !== '்')) {
          base = TAMIL_VOICED[ch];
        }
      }

      if (ch === 'ற' && prev === '்' && prev2 === 'ன') {
        base = 'dr';
      }

      if (next === '்') {
        out += base;
        i += 2;
      } else if (next && TAMIL_VOWEL_SIGNS[next]) {
        out += base + TAMIL_VOWEL_SIGNS[next];
        i += 2;
      } else {
        out += base + 'a';
        i++;
      }
      continue;
    }

    out += ch;
    i++;
  }
  return out;
}

function transliterateGenericIndicWord(
  word: string,
  vowels: Record<string, string>,
  vowelSigns: Record<string, string>,
  consonants: Record<string, string>,
  virama: string,
  anusvara: string,
  visarga: string,
  extra?: Record<string, string>,
  schwaDropAtEnd = false
): string {
  let out = '';
  const chars = Array.from(word);
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (extra && extra[ch]) {
      out += extra[ch];
      i++;
      continue;
    }

    // Nukta consonant in Hindi (e.g. क + ़)
    if (next === '़' && consonants[ch + next]) {
      const base = consonants[ch + next];
      const after = chars[i + 2];
      if (after === virama) {
        out += base;
        i += 3;
      } else if (after && vowelSigns[after]) {
        out += base + vowelSigns[after];
        i += 3;
      } else {
        const isLast = i + 2 >= chars.length;
        out += base + (schwaDropAtEnd && isLast ? '' : 'a');
        i += 2;
      }
      continue;
    }

    if (ch === anusvara) {
      out += 'm';
      i++;
      continue;
    }
    if (ch === 'ँ') {
      out += 'n';
      i++;
      continue;
    }
    if (ch === visarga) {
      out += 'h';
      i++;
      continue;
    }

    if (vowels[ch]) {
      out += vowels[ch];
      i++;
      continue;
    }

    if (consonants[ch]) {
      const base = consonants[ch];
      if (next === virama) {
        out += base;
        i += 2;
      } else if (next && vowelSigns[next]) {
        out += base + vowelSigns[next];
        i += 2;
      } else {
        const isLast = i + 1 >= chars.length;
        out += base + (schwaDropAtEnd && isLast ? '' : 'a');
        i++;
      }
      continue;
    }

    out += ch;
    i++;
  }
  return out;
}

function capitalizeSentenceStart(line: string): string {
  return line.replace(/(^|\s)([a-z])/g, (_, prefix, ch) => prefix + ch.toUpperCase());
}

export function transliterateLyrics(text: string, language?: string): string {
  if (!text || !text.trim()) return '';
  const detected = language && language !== 'English' ? language : detectLanguageFromText(text);
  if (detected === 'English') return text;

  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  return lines
    .map((line) => {
      if (!line.trim()) return '';
      const tokens = line.split(/(\s+)/);
      const converted = tokens
        .map((tok) => {
          if (!tok || /^\s+$/.test(tok)) return tok;
          if (detected === 'Tamil') return transliterateTamilWord(tok);
          if (detected === 'Malayalam') {
            return transliterateGenericIndicWord(
              tok,
              MALAYALAM_VOWELS,
              MALAYALAM_VOWEL_SIGNS,
              MALAYALAM_CONSONANTS,
              '്',
              'ം',
              'ഃ',
              MALAYALAM_CHILLU,
              false
            );
          }
          if (detected === 'Hindi') {
            return transliterateGenericIndicWord(
              tok,
              HINDI_VOWELS,
              HINDI_VOWEL_SIGNS,
              HINDI_CONSONANTS,
              '्',
              'ं',
              'ः',
              undefined,
              true
            );
          }
          if (detected === 'Telugu') {
            return transliterateGenericIndicWord(
              tok,
              TELUGU_VOWELS,
              TELUGU_VOWEL_SIGNS,
              TELUGU_CONSONANTS,
              '్',
              'ం',
              'ః',
              undefined,
              false
            );
          }
          return tok;
        })
        .join('');
      return capitalizeSentenceStart(converted);
    })
    .join('\n');
}

export function interleaveLyrics(primaryText: string, secondaryText: string): string {
  if (!primaryText.trim()) return secondaryText.trim();
  if (!secondaryText.trim()) return primaryText.trim();

  const splitStanzas = (txt: string) => {
    const normalized = txt.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (/\n\s*\n/.test(normalized)) {
      return normalized
        .split(/\n\s*\n+/)
        .map((s) => s.split('\n').map((l) => l.trim()).filter(Boolean).join('\n'))
        .filter(Boolean);
    }
    const lines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 3) return [lines.join('\n')];
    const grouped: string[] = [];
    for (let i = 0; i < lines.length; i += 2) {
      grouped.push(lines.slice(i, i + 2).join('\n'));
    }
    return grouped;
  };

  const pStanzas = splitStanzas(primaryText);
  const sStanzas = splitStanzas(secondaryText);
  const maxLen = Math.max(pStanzas.length, sStanzas.length);
  const out: string[] = [];

  for (let i = 0; i < maxLen; i++) {
    const p = pStanzas[i] ?? '';
    const s = sStanzas[i] ?? '';
    if (p && s) {
      out.push(`${p}\n${s}`);
    } else if (p || s) {
      out.push(p || s);
    }
  }
  return out.join('\n\n').trim();
}
