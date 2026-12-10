export interface BibleBook {
  en: string;
  ta: string;
  chapters: number;
  testament: 'OT' | 'NT';
}

export const BIBLE_BOOKS: BibleBook[] = [
  { en: 'Genesis', ta: 'ஆதியாகமம்', chapters: 50, testament: 'OT' },
  { en: 'Exodus', ta: 'யாத்திராகமம்', chapters: 40, testament: 'OT' },
  { en: 'Leviticus', ta: 'லேவியராகமம்', chapters: 27, testament: 'OT' },
  { en: 'Numbers', ta: 'எண்ணாகமம்', chapters: 36, testament: 'OT' },
  { en: 'Deuteronomy', ta: 'உபாகமம்', chapters: 34, testament: 'OT' },
  { en: 'Joshua', ta: 'யோசுவா', chapters: 24, testament: 'OT' },
  { en: 'Judges', ta: 'நியாயாதிபதிகள்', chapters: 21, testament: 'OT' },
  { en: 'Ruth', ta: 'ரூத்', chapters: 4, testament: 'OT' },
  { en: '1 Samuel', ta: '1 சாமுவேல்', chapters: 31, testament: 'OT' },
  { en: '2 Samuel', ta: '2 சாமுவேல்', chapters: 24, testament: 'OT' },
  { en: '1 Kings', ta: '1 இராஜாக்கள்', chapters: 22, testament: 'OT' },
  { en: '2 Kings', ta: '2 இராஜாக்கள்', chapters: 25, testament: 'OT' },
  { en: '1 Chronicles', ta: '1 நாளாகமம்', chapters: 29, testament: 'OT' },
  { en: '2 Chronicles', ta: '2 நாளாகமம்', chapters: 36, testament: 'OT' },
  { en: 'Ezra', ta: 'எஸ்றா', chapters: 10, testament: 'OT' },
  { en: 'Nehemiah', ta: 'நெகேமியா', chapters: 13, testament: 'OT' },
  { en: 'Esther', ta: 'எஸ்தர்', chapters: 10, testament: 'OT' },
  { en: 'Job', ta: 'யோபு', chapters: 42, testament: 'OT' },
  { en: 'Psalms', ta: 'சங்கீதம்', chapters: 150, testament: 'OT' },
  { en: 'Proverbs', ta: 'நீதிமொழிகள்', chapters: 31, testament: 'OT' },
  { en: 'Ecclesiastes', ta: 'பிரசங்கி', chapters: 12, testament: 'OT' },
  { en: 'Song of Solomon', ta: 'உன்னதப்பாட்டு', chapters: 8, testament: 'OT' },
  { en: 'Isaiah', ta: 'ஏசாயா', chapters: 66, testament: 'OT' },
  { en: 'Jeremiah', ta: 'எரேமியா', chapters: 52, testament: 'OT' },
  { en: 'Lamentations', ta: 'புலம்பல்', chapters: 5, testament: 'OT' },
  { en: 'Ezekiel', ta: 'எசேக்கியேல்', chapters: 48, testament: 'OT' },
  { en: 'Daniel', ta: 'தானியேல்', chapters: 12, testament: 'OT' },
  { en: 'Hosea', ta: 'ஓசியா', chapters: 14, testament: 'OT' },
  { en: 'Joel', ta: 'யோவேல்', chapters: 3, testament: 'OT' },
  { en: 'Amos', ta: 'ஆமோஸ்', chapters: 9, testament: 'OT' },
  { en: 'Obadiah', ta: 'ஒபதியா', chapters: 1, testament: 'OT' },
  { en: 'Jonah', ta: 'யோனா', chapters: 4, testament: 'OT' },
  { en: 'Micah', ta: 'மீகா', chapters: 7, testament: 'OT' },
  { en: 'Nahum', ta: 'நாகூம்', chapters: 3, testament: 'OT' },
  { en: 'Habakkuk', ta: 'ஆபகூக்', chapters: 3, testament: 'OT' },
  { en: 'Zephaniah', ta: 'செப்பனியா', chapters: 3, testament: 'OT' },
  { en: 'Haggai', ta: 'ஆகாய்', chapters: 2, testament: 'OT' },
  { en: 'Zechariah', ta: 'சகரியா', chapters: 14, testament: 'OT' },
  { en: 'Malachi', ta: 'மல்கியா', chapters: 4, testament: 'OT' },
  { en: 'Matthew', ta: 'மத்தேயு', chapters: 28, testament: 'NT' },
  { en: 'Mark', ta: 'மாற்கு', chapters: 16, testament: 'NT' },
  { en: 'Luke', ta: 'லூக்கா', chapters: 24, testament: 'NT' },
  { en: 'John', ta: 'யோவான்', chapters: 21, testament: 'NT' },
  { en: 'Acts', ta: 'அப்போஸ்தலர்', chapters: 28, testament: 'NT' },
  { en: 'Romans', ta: 'ரோமர்', chapters: 16, testament: 'NT' },
  { en: '1 Corinthians', ta: '1 கொரிந்தியர்', chapters: 16, testament: 'NT' },
  { en: '2 Corinthians', ta: '2 கொரிந்தியர்', chapters: 13, testament: 'NT' },
  { en: 'Galatians', ta: 'கலாத்தியர்', chapters: 6, testament: 'NT' },
  { en: 'Ephesians', ta: 'எபேசியர்', chapters: 6, testament: 'NT' },
  { en: 'Philippians', ta: 'பிலிப்பியர்', chapters: 4, testament: 'NT' },
  { en: 'Colossians', ta: 'கொலோசெயர்', chapters: 4, testament: 'NT' },
  { en: '1 Thessalonians', ta: '1 தெசலோனிக்கேயர்', chapters: 5, testament: 'NT' },
  { en: '2 Thessalonians', ta: '2 தெசலோனிக்கேயர்', chapters: 3, testament: 'NT' },
  { en: '1 Timothy', ta: '1 தீமோத்தேயு', chapters: 6, testament: 'NT' },
  { en: '2 Timothy', ta: '2 தீமோத்தேயு', chapters: 4, testament: 'NT' },
  { en: 'Titus', ta: 'தீத்து', chapters: 3, testament: 'NT' },
  { en: 'Philemon', ta: 'பிலேமோன்', chapters: 1, testament: 'NT' },
  { en: 'Hebrews', ta: 'எபிரெயர்', chapters: 13, testament: 'NT' },
  { en: 'James', ta: 'யாக்கோபு', chapters: 5, testament: 'NT' },
  { en: '1 Peter', ta: '1 பேதுரு', chapters: 5, testament: 'NT' },
  { en: '2 Peter', ta: '2 பேதுரு', chapters: 3, testament: 'NT' },
  { en: '1 John', ta: '1 யோவான்', chapters: 5, testament: 'NT' },
  { en: '2 John', ta: '2 யோவான்', chapters: 1, testament: 'NT' },
  { en: '3 John', ta: '3 யோவான்', chapters: 1, testament: 'NT' },
  { en: 'Jude', ta: 'யூதா', chapters: 1, testament: 'NT' },
  { en: 'Revelation', ta: 'வெளிப்படுத்தின விசேஷம்', chapters: 22, testament: 'NT' },
];

export interface StudyDay {
  day: number;
  readingEn: string;
  readingTa: string;
  chapterCount: number;
}

function buildPlan(totalDays: number): StudyDay[] {
  const allChapters: { en: string; ta: string; ch: number }[] = [];
  for (const b of BIBLE_BOOKS) {
    for (let c = 1; c <= b.chapters; c++) {
      allChapters.push({ en: b.en, ta: b.ta, ch: c });
    }
  }

  const total = allChapters.length; // 1189
  const days: StudyDay[] = [];
  let cursor = 0;

  for (let d = 1; d <= totalDays; d++) {
    const remainingChapters = total - cursor;
    const remainingDays = totalDays - d + 1;
    const count = Math.ceil(remainingChapters / remainingDays);
    const slice = allChapters.slice(cursor, cursor + count);
    cursor += count;

    // Group contiguous chapters by book
    const enParts: string[] = [];
    const taParts: string[] = [];
    let i = 0;
    while (i < slice.length) {
      const bookEn = slice[i].en;
      const bookTa = slice[i].ta;
      const startCh = slice[i].ch;
      let endCh = startCh;
      while (i + 1 < slice.length && slice[i + 1].en === bookEn) {
        i++;
        endCh = slice[i].ch;
      }
      const range = startCh === endCh ? `${startCh}` : `${startCh}–${endCh}`;
      enParts.push(`${bookEn} ${range}`);
      taParts.push(`${bookTa} ${range}`);
      i++;
    }

    days.push({
      day: d,
      readingEn: enParts.join(', '),
      readingTa: taParts.join(', '),
      chapterCount: slice.length,
    });
  }

  return days;
}

export function generate365DayPlan(): StudyDay[] {
  return buildPlan(365);
}

export function generate90DayPlan(): StudyDay[] {
  return buildPlan(90);
}
