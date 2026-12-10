export interface BibleBook {
  en: string;
  ta: string;
  ml: string;
  te: string;
  hi: string;
  chapters: number;
  testament: 'OT' | 'NT';
}

export const BIBLE_BOOKS: BibleBook[] = [
  { en: 'Genesis', ta: 'ஆதியாகமம்', ml: 'ഉല്പത്തി', te: 'ఆదికాండము', hi: 'उत्पत्ति', chapters: 50, testament: 'OT' },
  { en: 'Exodus', ta: 'யாத்திராகமம்', ml: 'പുറപ്പാട്', te: 'నిర్గమకాండము', hi: 'निर्गमन', chapters: 40, testament: 'OT' },
  { en: 'Leviticus', ta: 'லேவியராகமம்', ml: 'ലേവ്യപുസ്തകം', te: 'లేవీయకాండము', hi: 'लैव्यव्यवस्था', chapters: 27, testament: 'OT' },
  { en: 'Numbers', ta: 'எண்ணாகமம்', ml: 'സംഖ്യാപുസ്തകം', te: 'సంఖ్యాకాండము', hi: 'गिनती', chapters: 36, testament: 'OT' },
  { en: 'Deuteronomy', ta: 'உபாகமம்', ml: 'ആവർത്തനം', te: 'ద్వితీయోపదేశకాండము', hi: 'व्यवस्थाविवरण', chapters: 34, testament: 'OT' },
  { en: 'Joshua', ta: 'யோசுவா', ml: 'യോശുവ', te: 'యెహోషువ', hi: 'यहोशू', chapters: 24, testament: 'OT' },
  { en: 'Judges', ta: 'நியாயாதிபதிகள்', ml: 'ന്യായാധിപന്മാർ', te: 'న్యాయాధిపతులు', hi: 'न्यायियों', chapters: 21, testament: 'OT' },
  { en: 'Ruth', ta: 'ரூத்', ml: 'രൂത്ത്', te: 'రూతు', hi: 'रूत', chapters: 4, testament: 'OT' },
  { en: '1 Samuel', ta: '1 சாமுவேல்', ml: '1 ശമൂവേൽ', te: '1 సమూయేలు', hi: '1 शमूएल', chapters: 31, testament: 'OT' },
  { en: '2 Samuel', ta: '2 சாமுவேல்', ml: '2 ശമൂവേൽ', te: '2 సమూయేలు', hi: '2 शमूएल', chapters: 24, testament: 'OT' },
  { en: '1 Kings', ta: '1 இராஜாக்கள்', ml: '1 രാജാക്കന്മാർ', te: '1 రాజులు', hi: '1 राजा', chapters: 22, testament: 'OT' },
  { en: '2 Kings', ta: '2 இராஜாக்கள்', ml: '2 രാജാക്കന്മാർ', te: '2 రాజులు', hi: '2 राजा', chapters: 25, testament: 'OT' },
  { en: '1 Chronicles', ta: '1 நாளாகமம்', ml: '1 ദിനവൃത്താന്തം', te: '1 దినవృత్తాంతములు', hi: '1 इतिहास', chapters: 29, testament: 'OT' },
  { en: '2 Chronicles', ta: '2 நாளாகமம்', ml: '2 ദിനവൃത്താന്തം', te: '2 దినవృత్తాంతములు', hi: '2 इतिहास', chapters: 36, testament: 'OT' },
  { en: 'Ezra', ta: 'எஸ்றா', ml: 'എസ്രാ', te: 'ఎజ్రా', hi: 'एज्रा', chapters: 10, testament: 'OT' },
  { en: 'Nehemiah', ta: 'நெகேமியா', ml: 'നെഹെമ്യാവു', te: 'నెహెమ్యా', hi: 'नहेम्याह', chapters: 13, testament: 'OT' },
  { en: 'Esther', ta: 'எஸ்தர்', ml: 'എസ്ഥേർ', te: 'ఎస్తేరు', hi: 'एस्तेर', chapters: 10, testament: 'OT' },
  { en: 'Job', ta: 'யோபு', ml: 'ഇയ്യോബ്', te: 'యోబు', hi: 'अय्यूब', chapters: 42, testament: 'OT' },
  { en: 'Psalms', ta: 'சங்கீதம்', ml: 'സങ്കീർത്തനങ്ങൾ', te: 'కీర్తనల గ్రంథము', hi: 'भजन संहिता', chapters: 150, testament: 'OT' },
  { en: 'Proverbs', ta: 'நீதிமொழிகள்', ml: 'സദൃശവാക്യങ്ങൾ', te: 'సామెతలు', hi: 'नीतिवचन', chapters: 31, testament: 'OT' },
  { en: 'Ecclesiastes', ta: 'பிரசங்கி', ml: 'സഭാപ്രസംഗി', te: 'ప్రసంగి', hi: 'सभोपदेशक', chapters: 12, testament: 'OT' },
  { en: 'Song of Solomon', ta: 'உன்னதப்பாட்டு', ml: 'ഉത്തമഗീതം', te: 'పరమగీతము', hi: 'श्रेष्ठगीत', chapters: 8, testament: 'OT' },
  { en: 'Isaiah', ta: 'ஏசாயா', ml: 'യെശയ്യാ', te: 'యెషయా', hi: 'यशायाह', chapters: 66, testament: 'OT' },
  { en: 'Jeremiah', ta: 'எரேமியா', ml: 'യിരെമ്യാവു', te: 'యిర్మీయా', hi: 'यिर्मयाह', chapters: 52, testament: 'OT' },
  { en: 'Lamentations', ta: 'புலம்பல்', ml: 'വിലാപങ്ങൾ', te: 'విలాపవాక్యములు', hi: 'विलापगीत', chapters: 5, testament: 'OT' },
  { en: 'Ezekiel', ta: 'எசேக்கியேல்', ml: 'യെഹെസ്കേൽ', te: 'యెహెజ్కేలు', hi: 'यहेजकेल', chapters: 48, testament: 'OT' },
  { en: 'Daniel', ta: 'தானியேல்', ml: 'ദാനീയേൽ', te: 'దానియేలు', hi: 'दानिय्येल', chapters: 12, testament: 'OT' },
  { en: 'Hosea', ta: 'ஓசியா', ml: 'ഹോശേയ', te: 'హోషేయ', hi: 'होशे', chapters: 14, testament: 'OT' },
  { en: 'Joel', ta: 'யோவேல்', ml: 'യോവേൽ', te: 'యోవేలు', hi: 'योएल', chapters: 3, testament: 'OT' },
  { en: 'Amos', ta: 'ஆமோஸ்', ml: 'ആമോസ്', te: 'ఆమోసు', hi: 'आमोस', chapters: 9, testament: 'OT' },
  { en: 'Obadiah', ta: 'ஒபதியா', ml: 'ഓബദ്യാവു', te: 'ఓబద్యా', hi: 'ओबद्याह', chapters: 1, testament: 'OT' },
  { en: 'Jonah', ta: 'யோனா', ml: 'യോനാ', te: 'యోనా', hi: 'योना', chapters: 4, testament: 'OT' },
  { en: 'Micah', ta: 'மீகா', ml: 'മീഖാ', te: 'మీకా', hi: 'मीका', chapters: 7, testament: 'OT' },
  { en: 'Nahum', ta: 'நாகூம்', ml: 'നഹൂം', te: 'నహూము', hi: 'नहूम', chapters: 3, testament: 'OT' },
  { en: 'Habakkuk', ta: 'ஆபகூக்', ml: 'ഹബക്കൂക്', te: 'హబక్కూకు', hi: 'हबक्कूक', chapters: 3, testament: 'OT' },
  { en: 'Zephaniah', ta: 'செப்பனியா', ml: 'സെഫന്യാവു', te: 'జెఫన్యా', hi: 'सपन्याह', chapters: 3, testament: 'OT' },
  { en: 'Haggai', ta: 'ஆகாய்', ml: 'ഹഗ്ഗായി', te: 'హగ్గయి', hi: 'हाग्गै', chapters: 2, testament: 'OT' },
  { en: 'Zechariah', ta: 'சகரியா', ml: 'സെഖര്യാവു', te: 'జెకర్యా', hi: 'जकर्याह', chapters: 14, testament: 'OT' },
  { en: 'Malachi', ta: 'மல்கியா', ml: 'മലാഖി', te: 'మలాకీ', hi: 'मलाकी', chapters: 4, testament: 'OT' },
  { en: 'Matthew', ta: 'மத்தேயு', ml: 'മത്തായി', te: 'మత్తయి', hi: 'मत्ती', chapters: 28, testament: 'NT' },
  { en: 'Mark', ta: 'மாற்கு', ml: 'മർക്കോസ്', te: 'మార్కు', hi: 'मरकुस', chapters: 16, testament: 'NT' },
  { en: 'Luke', ta: 'லூக்கா', ml: 'ലൂക്കോസ്', te: 'లூకా', hi: 'लूका', chapters: 24, testament: 'NT' },
  { en: 'John', ta: 'யோவான்', ml: 'യോഹന്നാൻ', te: 'యోహాను', hi: 'यूहन्ना', chapters: 21, testament: 'NT' },
  { en: 'Acts', ta: 'அப்போஸ்தலர்', ml: 'അപ്പൊസ്തലന്മാരുടെ പ്രവൃത്തികൾ', te: 'అపొస్తలుల కార్యములు', hi: 'प्रेरितों के काम', chapters: 28, testament: 'NT' },
  { en: 'Romans', ta: 'ரோமர்', ml: 'റോമർ', te: 'రోమీయులకు', hi: 'रोमियों', chapters: 16, testament: 'NT' },
  { en: '1 Corinthians', ta: '1 கொரிந்தியர்', ml: '1 കൊരിന്ത്യർ', te: '1 కొరింథీయులకు', hi: '1 कुरिन्थियों', chapters: 16, testament: 'NT' },
  { en: '2 Corinthians', ta: '2 கொரிந்தியர்', ml: '2 കൊരിന്ത്യർ', te: '2 కొరింథీయులకు', hi: '2 कुरिन्थियों', chapters: 13, testament: 'NT' },
  { en: 'Galatians', ta: 'கலாத்தியர்', ml: 'ഗലാത്യർ', te: 'గలతీయులకు', hi: 'गलातियों', chapters: 6, testament: 'NT' },
  { en: 'Ephesians', ta: 'எபேசியர்', ml: 'എഫെസ്യർ', te: 'ఎఫెసీయులకు', hi: 'इफिसियों', chapters: 6, testament: 'NT' },
  { en: 'Philippians', ta: 'பிலிப்பியர்', ml: 'ഫിലിപ്പിയർ', te: 'ఫిలిప్పీయులకు', hi: 'फिलिप्पियों', chapters: 4, testament: 'NT' },
  { en: 'Colossians', ta: 'கொலோசெயர்', ml: 'കൊലൊസ്സ്യർ', te: 'కొలొస్సయులకు', hi: 'कुलुस्सियों', chapters: 4, testament: 'NT' },
  { en: '1 Thessalonians', ta: '1 தெசலோனிக்கேயர்', ml: '1 തെസ്സലൊനീക്യർ', te: '1 థెస్సలొనీకయులకు', hi: '1 थिस्सलुनीकियों', chapters: 5, testament: 'NT' },
  { en: '2 Thessalonians', ta: '2 தெசலோனிக்கேயர்', ml: '2 തെസ്സലൊനീക്യർ', te: '2 థెస్సలొనీకయులకు', hi: '2 थिस्सलुनीकियों', chapters: 3, testament: 'NT' },
  { en: '1 Timothy', ta: '1 தீமோத்தேயு', ml: '1 തിമൊഥെയൊസ്', te: '1 తిమోతికి', hi: '1 तीमुथियुस', chapters: 6, testament: 'NT' },
  { en: '2 Timothy', ta: '2 தீமோத்தேயு', ml: '2 തിമൊഥെയൊസ്', te: '2 తిమోతికి', hi: '2 तीमुथियुस', chapters: 4, testament: 'NT' },
  { en: 'Titus', ta: 'தீத்து', ml: 'തീത്തൊസ്', te: 'తీతుకు', hi: 'तीतुस', chapters: 3, testament: 'NT' },
  { en: 'Philemon', ta: 'பிலேமோன்', ml: 'ഫിലേമോൻ', te: 'ఫిలేమోనుకు', hi: 'फिलेमोन', chapters: 1, testament: 'NT' },
  { en: 'Hebrews', ta: 'எபிரெயர்', ml: 'എബ്രായർ', te: 'హెబ్రీయులకు', hi: 'इब्रानियों', chapters: 13, testament: 'NT' },
  { en: 'James', ta: 'யாக்கோபு', ml: 'യാക്കോബ്', te: 'యాకోబు', hi: 'याकूब', chapters: 5, testament: 'NT' },
  { en: '1 Peter', ta: '1 பேதுரு', ml: '1 പത്രൊസ്', te: '1 పేతురు', hi: '1 पतरस', chapters: 5, testament: 'NT' },
  { en: '2 Peter', ta: '2 பேதுரு', ml: '2 പത്രൊസ്', te: '2 పేతురు', hi: '2 पतरस', chapters: 3, testament: 'NT' },
  { en: '1 John', ta: '1 யோவான்', ml: '1 യോഹന്നാൻ', te: '1 యోహాను', hi: '1 यूहन्ना', chapters: 5, testament: 'NT' },
  { en: '2 John', ta: '2 யோவான்', ml: '2 യോഹന്നാൻ', te: '2 యోహాను', hi: '2 यूहन्ना', chapters: 1, testament: 'NT' },
  { en: '3 John', ta: '3 யோவான்', ml: '3 യോഹന്നാൻ', te: '3 యోహాను', hi: '3 यूहन्ना', chapters: 1, testament: 'NT' },
  { en: 'Jude', ta: 'யூதா', ml: 'യൂദാ', te: 'యూదా', hi: 'यहूदा', chapters: 1, testament: 'NT' },
  { en: 'Revelation', ta: 'வெளிப்படுத்தின விசேஷம்', ml: 'വെളിപ്പാട്', te: 'ప్రకటన గ్రంథము', hi: 'प्रकाशितवाक्य', chapters: 22, testament: 'NT' },
];

export interface StudyDay {
  day: number;
  readingEn: string;
  readingTa: string;
  readingMl: string;
  readingTe: string;
  readingHi: string;
  chapterCount: number;
}

function buildPlan(totalDays: number): StudyDay[] {
  const allChapters: { en: string; ta: string; ml: string; te: string; hi: string; ch: number }[] = [];
  for (const b of BIBLE_BOOKS) {
    for (let c = 1; c <= b.chapters; c++) {
      allChapters.push({ en: b.en, ta: b.ta, ml: b.ml, te: b.te, hi: b.hi, ch: c });
    }
  }

  const total = allChapters.length;
  const days: StudyDay[] = [];
  let cursor = 0;

  for (let d = 1; d <= totalDays; d++) {
    const remainingChapters = total - cursor;
    const remainingDays = totalDays - d + 1;
    const count = Math.ceil(remainingChapters / remainingDays);
    const slice = allChapters.slice(cursor, cursor + count);
    cursor += count;

    const enParts: string[] = [];
    const taParts: string[] = [];
    const mlParts: string[] = [];
    const teParts: string[] = [];
    const hiParts: string[] = [];
    let i = 0;
    while (i < slice.length) {
      const cur = slice[i];
      const startCh = cur.ch;
      let endCh = startCh;
      while (i + 1 < slice.length && slice[i + 1].en === cur.en) {
        i++;
        endCh = slice[i].ch;
      }
      const range = startCh === endCh ? `${startCh}` : `${startCh}–${endCh}`;
      enParts.push(`${cur.en} ${range}`);
      taParts.push(`${cur.ta} ${range}`);
      mlParts.push(`${cur.ml} ${range}`);
      teParts.push(`${cur.te} ${range}`);
      hiParts.push(`${cur.hi} ${range}`);
      i++;
    }

    days.push({
      day: d,
      readingEn: enParts.join(', '),
      readingTa: taParts.join(', '),
      readingMl: mlParts.join(', '),
      readingTe: teParts.join(', '),
      readingHi: hiParts.join(', '),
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
