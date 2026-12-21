'use client';

import { cleanDashAndNumbers } from '@/lib/lyricsFormatter';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import SongTagFolderPicker from '@/components/admin/SongTagFolderPicker';
import * as XLSX from 'xlsx';
import {
  detectLanguageFromText,
  getTranslitLabel,
  interleaveLyrics,
  transliterateLyrics,
} from '@/lib/transliterate';

const ALPHABET_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const getAlphabetLetter = (text: string): string => {
  const m = (text || '').trim().match(/[A-Za-z]/);
  return m ? m[0].toUpperCase() : '#';
};

const syncLetterTag = (prevTags: string, letter: string): string => {
  const cleaned = (prevTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t && !/^[A-Za-z#]$/.test(t));
  if (letter && /^[A-Za-z#]$/.test(letter)) {
    cleaned.push(letter.toUpperCase());
  }
  return cleaned.join(', ');
};

const normalizeDupKey = (s: string): string =>
  (s || '')
    .toLowerCase()
    .replace(/[\s.,!?;:"'()\[\]–—-]+/g, ' ')
    .trim();

const LANG_GROUPS: { group: string; options: string[] }[] = [
  { group: 'Tamil', options: ['Tamil', 'Tanglish', 'Tamil + Tanglish', 'Tamil + English', 'English'] },
  { group: 'Telugu', options: ['Telugu', 'Telugish', 'Telugu + Telugish', 'Telugu + English', 'English'] },
  { group: 'Malayalam', options: ['Malayalam', 'Manglish', 'Malayalam + Manglish', 'Malayalam + English', 'English'] },
  { group: 'Hindi', options: ['Hindi', 'Hindish', 'Hindi + Hindish', 'Hindi + English', 'English'] },
  { group: 'Kannada', options: ['Kannada', 'Kannadish', 'Kannada + Kannadish', 'Kannada + English', 'English'] },
  { group: 'Bengali', options: ['Bengali', 'Banglish', 'Bengali + Banglish', 'Bengali + English', 'English'] },
  { group: 'Marathi', options: ['Marathi', 'Marathish', 'Marathi + Marathish', 'Marathi + English', 'English'] },
  { group: 'Odia', options: ['Odia', 'Odiash', 'Odia + Odiash', 'Odia + English', 'English'] },
  { group: 'Assamese', options: ['Assamese', 'Assamesh', 'Assamese + Assamesh', 'Assamese + English', 'English'] },
];

const QUICK_SEASON_CATEGORIES: { label: string; q: string; section?: string }[] = [
  { label: 'Christmas', q: 'christmas', section: 'Christmas' },
  { label: 'New Year', q: 'new year', section: 'New Year' },
  { label: 'Good Friday', q: 'cross', section: 'Good Friday Songs' },
  { label: 'Easter', q: 'easter' },
  { label: 'Wedding', q: 'wedding' },
  { label: 'Communion', q: 'communion' },
  { label: 'Thanksgiving', q: 'thanks' },
  { label: 'Praise & Worship', q: 'praise' },
  { label: 'Prayer', q: 'prayer' },
  { label: 'Healing', q: 'healing' },
  { label: 'Holy Spirit', q: 'spirit' },
  { label: 'Cross & Blood', q: 'blood' },
  { label: 'Comfort', q: 'comfort' },
  { label: 'Revival', q: 'revival' },
  { label: 'Victory', q: 'victory' },
  { label: 'Old Tamil Songs', q: 'old' },
];

const SECTION_CATEGORY_MAP: Record<string, { category: string; tags: string }> = {
  Christmas: { category: 'Christmas', tags: 'christmas, worship' },
  Worship: { category: 'Worship', tags: 'worship, praise' },
  'New Year': { category: 'New Year', tags: 'new year, blessing, worship' },
  'Good Friday Songs': { category: 'Good Friday Songs', tags: 'good friday, cross, worship' },
  Paamalai: { category: 'Paamalai', tags: 'paamalai, hymn' },
  Keerthani: { category: 'Keerthani', tags: 'keerthani, worship' },
  Recent: { category: 'Worship', tags: 'worship, praise' },
  Songs: { category: 'Worship', tags: 'worship, praise' },
};

export default function SongUploadForm({
  categories,
  initialSong,
}: {
  categories: { id: number; name: string }[];
  initialSong?: any;
}) {
  const router = useRouter();
  const isEdit = Boolean(initialSong?.id);
  const [mode, setMode] = useState<'single' | 'bulk'>('single');

  const [title, setTitle] = useState(initialSong?.title || '');
  const [tamilTitle, setTamilTitle] = useState(initialSong?.tamilTitle || '');
  const [manualLetter, setManualLetter] = useState('');
  const alphabetLetter = manualLetter || (title.trim() ? getAlphabetLetter(title) : '');
  const [artistName, setArtistName] = useState(initialSong?.artist?.name || 'Christ Rhythm');
  const [category, setCategory] = useState(initialSong?.category?.name || 'Christmas');
  const [primaryLang, setPrimaryLang] = useState(initialSong?.language || 'Tamil');
  const [status, setStatus] = useState<'PUBLISHED' | 'DRAFT'>(initialSong?.status || 'PUBLISHED');
  const [promoteRecent, setPromoteRecent] = useState(true);
  const [promoteSongs, setPromoteSongs] = useState(true);
  const [promoteQuotes, setPromoteQuotes] = useState(false);
  const [quoteBg, setQuoteBg] = useState('from-lime-200 via-white to-emerald-200');
  const [section, setSection] = useState<string>(initialSong?.section || 'Recent');
  const [tags, setTags] = useState(initialSong?.tags || 'worship, praise');

  const hasHomeTag = (token: string) =>
    tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .includes(token.toLowerCase());

  const toggleHomeTag = (token: string) => {
    setTags((prev) => {
      const list = prev.split(',').map((t) => t.trim()).filter(Boolean);
      const exists = list.some((t) => t.toLowerCase() === token.toLowerCase());
      const next = exists
        ? list.filter((t) => t.toLowerCase() !== token.toLowerCase())
        : [...list, token];
      return next.join(', ');
    });
    if (token === 'home_marquee') {
      setPromoteQuotes((prev) => !prev);
    }
    if (token === 'home_recent') {
      setPromoteRecent((prev) => !prev);
    }
  };

  const [selectedLangs, setSelectedLangs] = useState<string[]>(
    initialSong?.languageTypes ? initialSong.languageTypes.split(',') : ['Tamil']
  );

  const [lyrics1, setLyrics1] = useState(initialSong?.tamilLyrics || initialSong?.lyrics || '');
  const [lyrics2, setLyrics2] = useState(initialSong?.tanglishLyrics || '');
  const [lyrics3, setLyrics3] = useState(initialSong?.tamilTanglishLyrics || '');
  const [lyrics4, setLyrics4] = useState(initialSong?.tamilEnglishLyrics || '');
  const [lyrics5, setLyrics5] = useState(initialSong?.englishLyrics || '');
  const [chords, setChords] = useState(initialSong?.chords || '');
  const [autoConvert, setAutoConvert] = useState(true);

  const [thumbnail, setThumbnail] = useState(initialSong?.thumbnail || '');
  const [pptUrl, setPptUrl] = useState(initialSong?.pptUrl || '');
  const [presenterUrl, setPresenterUrl] = useState(initialSong?.presenterUrl || '');

  const [seoTitle, setSeoTitle] = useState(initialSong?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialSong?.seoDescription || '');
  const [seoKeywords, setSeoKeywords] = useState(initialSong?.seoKeywords || '');
  const [slug, setSlug] = useState(initialSong?.slug || '');

  const [bulkJson, setBulkJson] = useState('[{"title":"Amazing Grace","category":"Worship","lyrics":"Amazing grace..."}]');
  const [message, setMessage] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [viewsCount, setViewsCount] = useState<string>(
    initialSong?.views != null ? String(initialSong.views) : '0'
  );
  const [existingSongs, setExistingSongs] = useState<{ id: number; title: string; tamilTitle?: string | null; slug?: string | null }[]>([]);

  useEffect(() => {
    if (isEdit) return;
    let active = true;
    fetch('/api/songs?limit=5000')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const list = Array.isArray(data) ? data : Array.isArray(data.songs) ? data.songs : [];
        setExistingSongs(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isEdit]);

  const duplicateSong = useMemo(() => {
    if (isEdit || existingSongs.length === 0) return null;
    const tKey = normalizeDupKey(title);
    const rKey = normalizeDupKey(tamilTitle);
    if (!tKey && !rKey) return null;
    return (
      existingSongs.find((s) => {
        const st = normalizeDupKey(s.title);
        const sr = normalizeDupKey(s.tamilTitle || '');
        return (tKey && st && tKey === st) || (rKey && sr && rKey === sr);
      }) || null
    );
  }, [isEdit, existingSongs, title, tamilTitle]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const toggleLang = (group: string, option: string) => {
    setPrimaryLang(group);
    setSelectedLangs((prev) =>
      prev.includes(option) ? prev.filter((l) => l !== option) : [...prev, option]
    );
  };

  const toggleLangAll = (group: string, options: string[]) => {
    setPrimaryLang(group);
    setSelectedLangs((prev) => {
      const allSelected = options.every((opt) => prev.includes(opt));
      if (allSelected) {
        return prev.filter((l) => !options.includes(l));
      }
      const next = new Set(prev);
      options.forEach((opt) => next.add(opt));
      return Array.from(next);
    });
  };

  const applyInstantTransliteration = (rawText: string, currentEngText: string) => {
    if (!rawText.trim()) {
      setLyrics2('');
      setLyrics3('');
      setLyrics4('');
      return;
    }

    const detected = detectLanguageFromText(rawText);
    const activeLang = detected !== 'English' ? detected : primaryLang;
    if (activeLang !== primaryLang) {
      setPrimaryLang(activeLang);
    }

    if (activeLang === 'English') return;

    const translitLabel = getTranslitLabel(activeLang);
    const localTranslit = transliterateLyrics(rawText, activeLang);
    const localBilingualTranslit = interleaveLyrics(rawText, localTranslit);

    setLyrics2(localTranslit);
    setLyrics3(localBilingualTranslit);

    const nextSelected = new Set<string>(selectedLangs);
    nextSelected.add(activeLang);
    nextSelected.add(translitLabel);
    nextSelected.add(`${activeLang} + ${translitLabel}`);

    if (currentEngText.trim()) {
      setLyrics4(interleaveLyrics(rawText, currentEngText));
      nextSelected.add(`${activeLang} + English`);
      nextSelected.add('English');
    }

    setSelectedLangs(Array.from(nextSelected));
  };

  const runFullApiGeneration = async (rawText: string, currentEngText: string) => {
    if (!rawText.trim()) return;
    const detected = detectLanguageFromText(rawText);
    const activeLang = detected !== 'English' ? detected : primaryLang;
    if (activeLang === 'English') return;
    const translitLabel = getTranslitLabel(activeLang);

    setGenerating(true);
    try {
      const res = await fetch('/api/admin/translate-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: rawText,
          language: activeLang,
          englishText: currentEngText.trim() || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.transliterated) setLyrics2(data.transliterated);
        if (data.bilingualTranslit) setLyrics3(data.bilingualTranslit);
        autoFillTitlesAndSeo(rawText, data.transliterated || lyrics2, activeLang);
        await generateAutoThumbnail(rawText, activeLang, false);
        const next = new Set<string>([
          activeLang,
          translitLabel,
          `${activeLang} + ${translitLabel}`,
        ]);
        if (data.english) {
          setLyrics5(data.english);
          next.add('English');
        }
        if (data.bilingualEnglish) {
          setLyrics4(data.bilingualEnglish);
          next.add(`${activeLang} + English`);
        }
        setSelectedLangs(Array.from(next));
      }
    } catch {
      // instant local transliteration already applied
    } finally {
      setGenerating(false);
    }
  };

  const handlePrimaryLyricsChange = (val: string) => {
    setLyrics1(val);
    if (autoConvert) {
      const detected = detectLanguageFromText(val);
      const activeLang = detected !== 'English' ? detected : primaryLang;
      applyInstantTransliteration(val, lyrics5);
      if (val.trim()) {
        autoFillTitlesAndSeo(val, lyrics2, activeLang);
      }
    }
  };

  const handlePrimaryLyricsPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!autoConvert) return;
    const pasted = e.clipboardData.getData('text');
    if (pasted && pasted.trim()) {
      setTimeout(() => {
        const currentVal = (e.target as HTMLTextAreaElement)?.value || pasted;
        const detected = detectLanguageFromText(currentVal);
        const activeLang = detected !== 'English' ? detected : primaryLang;
        applyInstantTransliteration(currentVal, lyrics5);
        autoFillTitlesAndSeo(currentVal, lyrics2, activeLang);
        runFullApiGeneration(currentVal, lyrics5);
      }, 50);
    }
  };

  const handleEnglishLyricsChange = (val: string) => {
    setLyrics5(val);
    if (autoConvert && lyrics1.trim()) {
      if (val.trim()) {
        setLyrics4(interleaveLyrics(lyrics1, val));
        setSelectedLangs((prev) =>
          Array.from(new Set([...prev, `${primaryLang} + English`, 'English']))
        );
      } else {
        setLyrics4('');
      }
    }
  };

  const generateAutoThumbnail = async (rawLyrics: string, lang: string, force = false) => {
    if (!force && thumbnail.trim()) return;
    const stanzaLines = rawLyrics
      .split(/\n\s*\n/)[0]
      ?.split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 4);
    if (!stanzaLines || stanzaLines.length === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep Teal-Navy background
    const grad = ctx.createLinearGradient(0, 0, 1280, 720);
    grad.addColorStop(0, '#07131c');
    grad.addColorStop(0.55, '#0b2230');
    grad.addColorStop(1, '#134e4a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Subtle gold glow
    const glow = ctx.createRadialGradient(1050, 140, 40, 1050, 140, 420);
    glow.addColorStop(0, 'rgba(245, 173, 66, 0.25)');
    glow.addColorStop(1, 'rgba(245, 173, 66, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1280, 720);

    // Border frame
    ctx.strokeStyle = 'rgba(245, 173, 66, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 1208, 648);

    // Top badge (Category + Language)
    ctx.fillStyle = '#f5ad42';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${(category || 'WORSHIP').toUpperCase()}  •  ${(lang || 'TAMIL').toUpperCase()}`, 640, 125);

    // First stanza lines centered
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px sans-serif';
    const startY = stanzaLines.length <= 2 ? 320 : 265;
    const lineHeight = 76;
    stanzaLines.forEach((line, i) => {
      const clipped = line.length > 42 ? `${line.slice(0, 40)}...` : line;
      ctx.fillText(clipped, 640, startY + i * lineHeight, 1100);
    });

    // Load site logo (/logo.png or /favicon.svg) with clean vector badge fallback
    const drawBadgeFallback = (x: number, y: number, size: number) => {
      const r = size * 0.22;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + size, y, x + size, y + size, r);
      ctx.arcTo(x + size, y + size, x, y + size, r);
      ctx.arcTo(x, y + size, x, y, r);
      ctx.arcTo(x, y, x + size, y, r);
      ctx.closePath();
      ctx.fillStyle = '#06295c';
      ctx.fill();
      ctx.strokeStyle = '#f8c146';
      ctx.lineWidth = Math.max(2, size * 0.045);
      ctx.stroke();
      ctx.fillStyle = '#f8c146';
      const cw = size * 0.14;
      const ch = size * 0.62;
      ctx.fillRect(x + (size - cw) / 2, y + (size - ch) / 2, cw, ch);
      const bw = size * 0.48;
      const bh = size * 0.14;
      ctx.fillRect(x + (size - bw) / 2, y + size * 0.36, bw, bh);
      ctx.restore();
    };

    const loadLogoImg = async (): Promise<HTMLImageElement | null> => {
      const candidates = ['/logo.png', '/logo.svg', '/favicon.svg'];
      for (const src of candidates) {
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const el = new Image();
          el.crossOrigin = 'anonymous';
          el.onload = () => resolve(el);
          el.onerror = () => resolve(null);
          el.src = src;
        });
        if (img) return img;
      }
      return null;
    };

    const logoImg = await loadLogoImg();

    // Top-left logo + brand mark
    if (logoImg) {
      ctx.drawImage(logoImg, 64, 58, 56, 56);
    } else {
      drawBadgeFallback(64, 58, 56);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Christ Rhythm', 132, 94);

    // Bottom dark brand pill: Logo + www.christ-rhythm.com
    ctx.save();
    ctx.fillStyle = 'rgba(6, 41, 92, 0.88)';
    ctx.strokeStyle = 'rgba(248, 193, 70, 0.7)';
    ctx.lineWidth = 2;
    const pillW = 460;
    const pillH = 54;
    const pillX = (1280 - pillW) / 2;
    const pillY = 594;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 27);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (logoImg) {
      ctx.drawImage(logoImg, pillX + 20, pillY + 9, 36, 36);
    } else {
      drawBadgeFallback(pillX + 20, pillY + 9, 36);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fcd34d';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('www.christ-rhythm.com', pillX + pillW / 2 + 18, pillY + 35);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `song-thumb-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      if (res.ok) {
        const up = await res.json();
        if (up?.url) {
          setThumbnail(up.url);
          return;
        }
      }
    } catch {
      // fall back to compact JPEG data URL
    }
    setThumbnail(dataUrl);
  };

  const pickTitleLine = (text: string) => {
    return (
      text
        .split(/\r?\n/)
        .map((l) =>
          l
            .replace(/^[-–—\s\d.,()]+/, '')
            .replace(/[-–—\s\d.,()]+$/, '')
            .replace(/[.,!?;:"'()\[\]]+/g, '')
            .trim()
        )
        .find((l) => /[A-Za-z\u0B80-\u0BFF\u0D00-\u0D7F\u0900-\u097F\u0C00-\u0C7F\u0C80-\u0CFF]/.test(l)) || ''
    );
  };

  const autoFillTitlesAndSeo = (primaryLyrics: string, translitLyrics: string, lang: string) => {
    const cleanReg = pickTitleLine(primaryLyrics);
    const cleanEng = pickTitleLine(translitLyrics);

    const titleHasLatin = /[A-Za-z]/.test(title.trim());
    const cleanEngHasLatin = /[A-Za-z]/.test(cleanEng);
    const shouldReplaceTitle =
      (!title.trim() && Boolean(cleanEng || cleanReg)) ||
      (!titleHasLatin && cleanEngHasLatin);

    const finalReg = tamilTitle.trim() || cleanReg || (!titleHasLatin ? title.trim() : '');
    const finalEng = shouldReplaceTitle ? (cleanEng || cleanReg) : (title.trim() || cleanEng || cleanReg);

    if (!tamilTitle.trim() && finalReg) setTamilTitle(finalReg);
    if (shouldReplaceTitle && finalEng) {
      setTitle(finalEng);
      setManualLetter('');
      setTags((prev) => syncLetterTag(prev, getAlphabetLetter(finalEng)));
    } else if (finalEng && !manualLetter) {
      setTags((prev) => syncLetterTag(prev, getAlphabetLetter(finalEng)));
    }

    if (finalEng) {
      const builtSlug = `${finalEng} lyrics`
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      if (!slug.trim() && builtSlug) setSlug(builtSlug);

      const builtSeoTitle = finalReg && finalReg !== finalEng
        ? `${finalEng} Lyrics Song Chords PPT - ${finalReg} | Christ Rhythm`
        : `${finalEng} Lyrics Song Chords PPT | Christ Rhythm`;
      if (!seoTitle.trim()) setSeoTitle(builtSeoTitle);

      const builtDesc = finalReg && finalReg !== finalEng
        ? `${finalEng} (${finalReg}) ${lang} Christian worship song lyrics, chords, PPT slides & English translation on Christ Rhythm.`
        : `${finalEng} ${lang} Christian worship song lyrics, chords, PPT slides on Christ Rhythm.`;
      if (!seoDescription.trim()) setSeoDescription(builtDesc);

      const builtKeywords = [
        finalEng,
        finalReg && finalReg !== finalEng ? finalReg : '',
        `${lang.toLowerCase()} christian songs`,
        `${finalEng} lyrics`,
        `${finalEng} ppt`,
        category,
        artistName,
        'worship songs',
        'christ rhythm',
      ]
        .filter(Boolean)
        .join(', ');
      if (!seoKeywords.trim()) setSeoKeywords(builtKeywords);
    }
  };

  const handleCleanDashNumbers = () => {
    const boxes: [string, (v: string) => void][] = [
      [lyrics1, setLyrics1],
      [lyrics2, setLyrics2],
      [lyrics3, setLyrics3],
      [lyrics4, setLyrics4],
      [lyrics5, setLyrics5],
    ];
    let totalRemoved = 0;
    let nextL1 = lyrics1;
    let nextL2 = lyrics2;
    boxes.forEach(([val, setter], idx) => {
      if (!val || !val.trim()) return;
      const res = cleanDashAndNumbers(val);
      if (res.formatted !== val) setter(res.formatted);
      if (idx === 0) nextL1 = res.formatted;
      if (idx === 1) nextL2 = res.formatted;
      totalRemoved += res.removed;
    });
    if (nextL1.trim()) {
      const detected = detectLanguageFromText(nextL1);
      const activeLang = detected !== 'English' ? detected : primaryLang;
      autoFillTitlesAndSeo(nextL1, nextL2, activeLang);
    }
    setMessage(
      totalRemoved > 0
        ? `Fixed Error: removed ${totalRemoved} extra item(s) (-1/-2, (2), dashed banner, cue, punctuation).`
        : 'Lyrics look clean — no extra items found.'
    );
  };

  const [chordsLang, setChordsLang] = useState<'tamil' | 'tanglish' | 'english'>('tanglish');

  const handleGenerateChordsTemplate = (langMode: 'tamil' | 'tanglish' | 'english' = chordsLang) => {
    setChordsLang(langMode);
    const sourceMap = {
      tamil: lyrics1,
      tanglish: lyrics2,
      english: lyrics5,
    };
    const labelMap = {
      tamil: activeGroup.options[0],
      tanglish: activeGroup.options[1],
      english: 'English',
    };
    const source = (sourceMap[langMode] || '').trim();
    if (!source) {
      setMessage(`No ${labelMap[langMode]} lyrics found in that box yet.`);
      return;
    }
    const header = `Scale: C Major\nTempo: 4/4\nIntro: C   G   Am   F\n`;
    const progression = ['C   G   Am   F', 'F   G   C', 'Am   F   C   G', 'F   G   Em   Am'];
    const blocks = source
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block, bIdx) => {
        const lines = block
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        return lines
          .map((line, lIdx) => `${progression[(bIdx + lIdx) % progression.length]}\n${line}`)
          .join('\n');
      });
    setChords(`${header}\n${blocks.join('\n\n')}`);
    setMessage(`${labelMap[langMode]} Chords template generated — adjust scale/chords to match the song.`);
  };

  const handleAutoGenerateVariants = async () => {
    if (!lyrics1.trim()) {
      setMessage('Please paste the original lyrics in Box 1 first.');
      return;
    }

    setGenerating(true);
    setMessage('');

    const detected = detectLanguageFromText(lyrics1);
    const activeLang = detected !== 'English' ? detected : primaryLang;
    autoFillTitlesAndSeo(lyrics1, lyrics2, activeLang);
    if (activeLang !== primaryLang) {
      setPrimaryLang(activeLang);
    }

    const translitLabel = getTranslitLabel(activeLang);
    applyInstantTransliteration(lyrics1, lyrics5);

    const nextSelected = new Set<string>(selectedLangs);
    nextSelected.add(activeLang);
    nextSelected.add(translitLabel);
    nextSelected.add(`${activeLang} + ${translitLabel}`);

    try {
      const res = await fetch('/api/admin/translate-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: lyrics1,
          language: activeLang,
          englishText: lyrics5.trim() || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.transliterated) setLyrics2(data.transliterated);
        if (data.bilingualTranslit) setLyrics3(data.bilingualTranslit);
        if (data.english) {
          setLyrics5(data.english);
          nextSelected.add('English');
        }
        if (data.bilingualEnglish) {
          setLyrics4(data.bilingualEnglish);
          nextSelected.add(`${activeLang} + English`);
        }
        setSelectedLangs(Array.from(nextSelected));
        setMessage(
          data.englishNote
            ? `Generated ${translitLabel} & ${activeLang} + ${translitLabel}! (${data.englishNote})`
            : `All ${activeLang} variants (${translitLabel}, ${activeLang} + ${translitLabel}${data.english ? `, ${activeLang} + English, English` : ''}) generated!`
        );
      } else {
        setSelectedLangs(Array.from(nextSelected));
        setMessage(`Generated ${translitLabel} & ${activeLang} + ${translitLabel}!`);
      }
    } catch {
      setSelectedLangs(Array.from(nextSelected));
      setMessage(`Generated ${translitLabel} & ${activeLang} + ${translitLabel}!`);
    } finally {
      setGenerating(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setTamilTitle('');
    setManualLetter('');
    setTags('worship, praise');
    setLyrics1('');
    setLyrics2('');
    setLyrics3('');
    setLyrics4('');
    setLyrics5('');
    setThumbnail('');
    setPptUrl('');
    setPresenterUrl('');
    setSeoTitle('');
    setSeoDescription('');
    setSeoKeywords('');
    setSlug('');
  };

  const handleFileUpload = async (file: File, setter: (url: string) => void) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (res.ok) {
      const data = await res.json();
      setter(data.url);
    } else {
      setMessage('File upload failed');
    }
  };

  const submitSong = async (
    action: 'save' | 'add_another' | 'continue',
    overrideStatus?: 'PUBLISHED' | 'DRAFT'
  ) => {
    const effectiveStatus = overrideStatus || status;
    if (overrideStatus) setStatus(overrideStatus);
    setLoading(true);
    setMessage('');
    try {
      const url = isEdit ? `/api/songs/${initialSong.id}` : '/api/songs';
      const method = isEdit ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          tamilTitle,
          artistName,
          category,
          status: effectiveStatus,
          section,
          tags: promoteQuotes && !hasHomeTag('home_marquee')
            ? [tags.trim(), 'home_marquee'].filter(Boolean).join(', ')
            : tags,
          language: primaryLang,
          languageTypes: selectedLangs.join(','),
          lyrics: lyrics1 || lyrics5 || lyrics2 || lyrics3 || lyrics4,
          tamilLyrics: lyrics1,
          tanglishLyrics: lyrics2,
          tamilTanglishLyrics: lyrics3,
          tamilEnglishLyrics: lyrics4,
          englishLyrics: lyrics5,
          chords: chords.trim() || null,
          thumbnail,
          pptUrl,
          presenterUrl,
          seoTitle,
          seoDescription,
          seoKeywords,
          slug: slug || undefined,
          views: Math.max(0, parseInt(viewsCount, 10) || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Failed to save song');
      } else {
        if (promoteQuotes && status === 'PUBLISHED') {
          const quoteText = tamilTitle ? `${title}\n${tamilTitle}` : title;
          try {
            await fetch('/api/quotes', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: quoteText, bg: quoteBg }),
            });
          } catch {
            // non-blocking
          }
        }
        if (action === 'add_another') {
        resetForm();
        setMessage(`Saved "${data.title}"! Ready to add another song.`);
        if (isEdit) router.push('/admin/songs/upload');
      } else if (action === 'continue') {
        setMessage(`Saved "${data.title}"!`);
        if (!isEdit) router.push(`/admin/songs/${data.id}/edit`);
        } else {
          router.push('/admin/songs');
          router.refresh();
        }
      }
    } catch {
      setMessage('Unexpected error saving song');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isEdit || !confirm('Delete this song permanently?')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/songs/${initialSong.id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/admin/songs');
        router.refresh();
      } else {
        setMessage('Failed to delete song');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExcelOrCsvFile = async (file: File) => {
    setMessage('');
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });

      const cleanText = (v: any) =>
        String(v ?? '')
          .replace(/\r\n/g, '\n')
          .replace(/\r/g, '\n')
          .replace(/<br\s*\/?>/gi, '\n')
          .trim();

      const pick = (row: Record<string, any>, keys: string[]) => {
        for (const k of keys) {
          const found = Object.keys(row).find((rk) => rk.trim().toLowerCase() === k.toLowerCase());
          if (found && String(row[found]).trim() !== '') return row[found];
        }
        return '';
      };

      const allRows: { row: Record<string, any>; sheetName: string }[] = [];
      for (const sheetName of wb.SheetNames) {
        const sheet = wb.Sheets[sheetName];
        const sheetRows = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: '' });
        for (const row of sheetRows) {
          allRows.push({ row, sheetName });
        }
      }

      const mapped = allRows
        .map(({ row: r, sheetName }) => {
          const rawLyrics = cleanText(pick(r, ['lyrics', 'full lyrics', 'tamilLyrics', 'tamil lyrics']));
          const rawRegional = cleanText(pick(r, ['tamilLyrics', 'tamil lyrics'])) || rawLyrics;
          const sheetLang = ['Tamil', 'Malayalam', 'Hindi', 'Telugu', 'English'].find(
            (l) => l.toLowerCase() === sheetName.trim().toLowerCase()
          );
          const lang =
            cleanText(pick(r, ['language'])) ||
            sheetLang ||
            (rawRegional ? detectLanguageFromText(rawRegional) : 'Tamil');
          const rawEng = cleanText(pick(r, ['englishLyrics', 'english lyrics']));
          const autoTranslit =
            cleanText(pick(r, ['tanglishLyrics', 'tanglish lyrics'])) ||
            (rawRegional && lang !== 'English' ? transliterateLyrics(rawRegional, lang) : '');
          const autoPairTranslit =
            cleanText(pick(r, ['tamilTanglishLyrics', 'tamil + tanglish lyrics'])) ||
            (rawRegional && autoTranslit ? interleaveLyrics(rawRegional, autoTranslit) : '');
          const autoPairEng =
            cleanText(pick(r, ['tamilEnglishLyrics', 'tamil + english lyrics'])) ||
            (rawRegional && rawEng ? interleaveLyrics(rawRegional, rawEng) : '');

          return {
            title: cleanText(pick(r, ['title', 'song title', 'name'])),
            tamilTitle: cleanText(pick(r, ['tamilTitle', 'tamil title', 'regional title'])),
            artistName: cleanText(pick(r, ['artistName', 'artist', 'singer name', 'singer'])) || 'Christ Rhythm',
            category: cleanText(pick(r, ['category', 'song category'])) || 'Christmas',
            language: lang,
            section: cleanText(pick(r, ['section', 'song status'])) || 'Recent',
            tags: cleanText(pick(r, ['tags'])),
            seoTitle: cleanText(pick(r, ['seoTitle', 'seo title'])),
            seoDescription: cleanText(pick(r, ['seoDescription', 'seo description'])),
            seoKeywords: cleanText(pick(r, ['seoKeywords', 'seo keywords'])),
            slug: cleanText(pick(r, ['slug'])),
            status: cleanText(pick(r, ['status'])).toUpperCase() === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
            lyrics: rawLyrics,
            tamilLyrics: rawRegional,
            tanglishLyrics: autoTranslit,
            tamilTanglishLyrics: autoPairTranslit,
            tamilEnglishLyrics: autoPairEng,
            englishLyrics: rawEng,
          };
        })
        .filter((s) => s.title && (s.lyrics || s.tamilLyrics || s.englishLyrics || s.tanglishLyrics));

      setBulkJson(JSON.stringify(mapped, null, 2));
      setMessage(
        `Loaded ${mapped.length} song(s) from "${file.name}" with auto-generated transliteration & paragraph breaks! Click "Import All Songs" to publish.`
      );
    } catch {
      setMessage('Could not read Excel/CSV file. Please check the file format.');
    }
  };

  const handleBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const songs = JSON.parse(bulkJson);
      const res = await fetch('/api/admin/songs/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songs }),
      });
      const data = await res.json();
      setMessage(res.ok ? `Imported ${data.imported} songs!` : data.error || 'Bulk import failed');
    } catch {
      setMessage('Invalid JSON array');
    } finally {
      setLoading(false);
    }
  };

  const activeGroup = LANG_GROUPS.find((g) => g.group === primaryLang) || LANG_GROUPS[0];
  const lyricBoxes: [string, string, (v: string) => void][] = [
    [`${activeGroup.options[0]} Lyrics`, lyrics1, handlePrimaryLyricsChange],
    [`${activeGroup.options[1]} Lyrics`, lyrics2, setLyrics2],
    [`${activeGroup.options[2]} Lyrics`, lyrics3, setLyrics3],
    [`${activeGroup.options[3]} Lyrics`, lyrics4, setLyrics4],
    [`${activeGroup.options[4]} Lyrics`, lyrics5, handleEnglishLyricsChange],
  ];

  return (
    <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
      {duplicateSong && (
        <div className="p-4 rounded-xl bg-rose-600 text-white border-2 border-rose-800 shadow-md flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-block w-3.5 h-3.5 rounded-full bg-red-200 ring-4 ring-rose-400 animate-pulse shrink-0" />
            <div className="text-sm font-extrabold">
              Already Exists! இந்தப் பாட்டு ஏற்கனவே இருக்கு:{' '}
              <span className="underline">
                {duplicateSong.title}
                {duplicateSong.tamilTitle ? ` (${duplicateSong.tamilTitle})` : ''}
              </span>
            </div>
          </div>
          <a
            href={`/admin/songs/${duplicateSong.id}/edit`}
            className="px-3.5 py-1.5 rounded-lg bg-white text-rose-700 text-xs font-extrabold hover:bg-rose-50 transition whitespace-nowrap"
          >
            Edit Existing →
          </a>
        </div>
      )}

      {!isEdit && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${mode === 'single' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            Add / Edit Song
          </button>
          <button
            type="button"
            onClick={() => setMode('bulk')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${mode === 'bulk' ? 'bg-[#06295c] text-white' : 'bg-slate-100 text-slate-700'}`}
          >
            Bulk Import (100+ Songs JSON / Excel)
          </button>
        </div>
      )}

      {message && (
        <div className="p-3 bg-blue-50 border border-blue-200 text-[#06295c] rounded-xl text-sm font-medium">
          {message}
        </div>
      )}

      {mode === 'single' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-9 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5">
                <label className="block text-xs font-bold text-slate-600 mb-1">Song Title *</label>
                <input
                  value={title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setTitle(nextTitle);
                    if (!nextTitle.trim()) {
                      setManualLetter('');
                    setViewsCount('0');
                      setTags((prev) => syncLetterTag(prev, ''));
                    } else if (!manualLetter) {
                      setTags((prev) => syncLetterTag(prev, getAlphabetLetter(nextTitle)));
                    }
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="md:col-span-5">
                <label className="block text-xs font-bold text-slate-600 mb-1">Regional Title ({primaryLang})</label>
                <input value={tamilTitle} onChange={(e) => setTamilTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Letter (A–Z){!manualLetter && alphabetLetter ? ' · Auto' : ''}
                </label>
                <select
                  value={alphabetLetter}
                  onChange={(e) => {
                    const nextLetter = e.target.value;
                    setManualLetter(nextLetter);
                    const effective = nextLetter || (title.trim() ? getAlphabetLetter(title) : '');
                    setTags((prev) => syncLetterTag(prev, effective));
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#06295c]"
                >
                  <option value="">Auto</option>
                  {ALPHABET_LETTERS.map((ltr) => (
                    <option key={ltr} value={ltr}>
                      {ltr}
                    </option>
                  ))}
                  <option value="#">#</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Artist *</label>
                <input value={artistName} onChange={(e) => setArtistName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Category / Season *</label>
                <select
                  value={category}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    setCategory(val);
                    const sc = QUICK_SEASON_CATEGORIES.find((s) => s.label === val);
                    if (sc) {
                      setTags((prev) => {
                        const existing = prev.split(',').map((t) => t.trim()).filter(Boolean);
                        const lower = existing.map((t) => t.toLowerCase());
                        if (!lower.includes(sc.q.toLowerCase())) existing.unshift(sc.q);
                        if (!lower.includes(sc.label.toLowerCase())) existing.push(sc.label.toLowerCase());
                        return existing.join(', ');
                      });
                      if (sc.section) setSection(sc.section);
                    } else if (SECTION_CATEGORY_MAP[val]) {
                      setTags(syncLetterTag(SECTION_CATEGORY_MAP[val].tags, alphabetLetter));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <optgroup label="Main Categories">
                    <option value="Christmas">Christmas</option>
                    <option value="Worship">Worship</option>
                    <option value="Praise">Praise</option>
                    <option value="Inspirational">Inspirational</option>
                    {categories
                      .map((c) => c.name)
                      .filter((n) => !['Christmas', 'Worship', 'Praise', 'Inspirational'].includes(n))
                      .map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                  </optgroup>
                  <optgroup label="Season Categories">
                    {QUICK_SEASON_CATEGORIES.map((s) => (
                      <option key={s.label} value={s.label}>{s.label}</option>
                    ))}
                  </optgroup>
                </select>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Or type custom category"
                  className="mt-1.5 w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Song Status *</label>
                <select
                  value={`${status}:${section}`}
                  onChange={(e) => {
                    const [st, sec] = e.target.value.split(':');
                    setStatus(st as any);
                    setSection(sec);
                    const mapped = SECTION_CATEGORY_MAP[sec];
                    if (mapped) {
                      setCategory(mapped.category);
                      setTags(syncLetterTag(mapped.tags, alphabetLetter));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="PUBLISHED:Recent">Recent (Published)</option>
                  <option value="PUBLISHED:Songs">Songs (Published)</option>
                  <option value="PUBLISHED:Paamalai">Paamalai (Published)</option>
                  <option value="PUBLISHED:Keerthani">Keerthani (Published)</option>
                  <option value="PUBLISHED:Christmas">Christmas (Published)</option>
                  <option value="PUBLISHED:Worship">Worship (Published)</option>
                  <option value="PUBLISHED:Good Friday Songs">Good Friday Songs (Published)</option>
                  <option value="PUBLISHED:New Year">New Year (Published)</option>
                  <option value="PUBLISHED:Promotion">Promotion (Published)</option>
                  <option value="DRAFT:Recent">Draft</option>
                </select>
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#06295c]">
                  Homepage Display (Choose Where This Song Appears)
                </label>
                {promoteQuotes && (
                  <select
                    value={quoteBg}
                    onChange={(e) => setQuoteBg(e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-amber-300 text-xs bg-white text-slate-800"
                  >
                    <option value="from-lime-200 via-white to-emerald-200">Green Mint</option>
                    <option value="from-sky-100 via-white to-slate-100">Sky Light</option>
                    <option value="from-blue-300 via-white to-indigo-200">Royal Blue</option>
                    <option value="from-teal-100 via-white to-cyan-100">Teal Mist</option>
                    <option value="from-amber-200 via-white to-yellow-200">Gold Sun</option>
                  </select>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => toggleHomeTag('home_popular')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                    hasHomeTag('home_popular')
                      ? 'bg-[#f5ad42] border-[#d98c1f] text-[#071930] shadow-sm'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#f5ad42]'
                  }`}
                >
                  {hasHomeTag('home_popular') ? '★ Popular ✓' : '☆ Popular'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleHomeTag('home_trending')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                    hasHomeTag('home_trending')
                      ? 'bg-orange-500 border-orange-600 text-white shadow-sm'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-orange-400'
                  }`}
                >
                  {hasHomeTag('home_trending') ? '🔥 Trending ✓' : 'Trending'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleHomeTag('home_recent')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                    hasHomeTag('home_recent')
                      ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {hasHomeTag('home_recent') ? '🆕 Recent ✓' : 'Recent'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleHomeTag('home_marquee')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                    hasHomeTag('home_marquee') || promoteQuotes
                      ? 'bg-[#0c2748] border-[#0c2748] text-white shadow-sm'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#0c2748]'
                  }`}
                >
                  {hasHomeTag('home_marquee') || promoteQuotes ? '📢 Auto Scroller ✓' : 'Auto Scroller'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-slate-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promoteRecent}
                    onChange={(e) => setPromoteRecent(e.target.checked)}
                    className="w-4 h-4 accent-[#06295c]"
                  />
                  Recent
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promoteSongs}
                    onChange={(e) => setPromoteSongs(e.target.checked)}
                    className="w-4 h-4 accent-[#06295c]"
                  />
                  Songs
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-amber-800">
                  <input
                    type="checkbox"
                    checked={promoteQuotes}
                    onChange={(e) => setPromoteQuotes(e.target.checked)}
                    className="w-4 h-4 accent-amber-600"
                  />
                  Quotes Marquee (Auto-Scroll)
                </label>
              </div>
              <p className="text-[11px] text-slate-600">
                Quotes Marquee tick பண்ணி Save பண்ணாலே, அந்தப் பாட்டு தானாக Home page auto-scroll quotes-ல சேர்ந்துடும்.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Tags</label>
              <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="worship, praise" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <SongTagFolderPicker
                tags={tags}
                onChangeTags={setTags}
                categoryNames={categories.map((c) => c.name)}
                onSelectCategory={(catName) => setCategory(catName)}
                onSelectArtist={(name) => setArtistName(name)}
                onSelectSection={(sec) => setSection(sec)}
              />
            </div>

            <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#06295c]">Language Type</label>
              {LANG_GROUPS.map(({ group, options }) => {
                const allSelected = options.every((opt) => selectedLangs.includes(opt));
                return (
                  <div key={group} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm">
                    <span className="w-24 font-bold text-[#06295c]">{group}</span>
                    {options.map((opt) => (
                      <label key={`${group}-${opt}`} className="flex items-center gap-1.5 text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedLangs.includes(opt)}
                          onChange={() => toggleLang(group, opt)}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                    <label
                      className={`ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-bold cursor-pointer transition ${
                        allSelected
                          ? 'bg-[#06295c] text-white border-[#06295c]'
                          : 'bg-amber-50 text-[#06295c] border-amber-300 hover:bg-amber-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={() => toggleLangAll(group, options)}
                        className="accent-amber-500"
                      />
                      <span>All {group} (Full)</span>
                    </label>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#06295c]">
                    All Lyrics in One Page ({primaryLang})
                  </h3>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 mt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoConvert}
                      onChange={(e) => setAutoConvert(e.target.checked)}
                    />
                    <span>Auto-generate {activeGroup.options[1]} &amp; {activeGroup.options[2]} automatically as you paste/type</span>
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => document.getElementById('seo-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-200"
                  >
                    Jump to SEO &darr;
                  </button>
                  <button
                    type="button"
                    onClick={handleCleanDashNumbers}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                  >
                    ✨ Fixed Error
                  </button>
                  <button
                    type="button"
                    disabled={generating}
                    onClick={handleAutoGenerateVariants}
                  className="px-3.5 py-1.5 rounded-lg bg-[#06295c] hover:bg-[#0a3d88] text-white text-xs font-bold transition disabled:opacity-60"
                >
                  {generating ? 'Generating...' : 'Generate English + All Variants'}
                  </button>
                </div>
              </div>

              {lyricBoxes.map(([label, val, setter], idx) => (
                <div key={label}>
                  <label className="block text-xs font-bold text-slate-600 mb-1">{label}</label>
                  <textarea
                    rows={4}
                    value={val}
                    onChange={(e) => setter(e.target.value)}
                    onPaste={idx === 0 ? handlePrimaryLyricsPaste : undefined}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#06295c]">
                    Chords Sheet (Guitar / Keyboard)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Auto-builds a starter chord template above your lyrics (edit chords to match your key)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleGenerateChordsTemplate('tamil')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                      chordsLang === 'tamil'
                        ? 'bg-[#06295c] text-white'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {activeGroup.options[0]}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenerateChordsTemplate('tanglish')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                      chordsLang === 'tanglish'
                        ? 'bg-amber-500 text-white'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {activeGroup.options[1]}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenerateChordsTemplate('english')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                      chordsLang === 'english'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    English
                  </button>
                  {chords && (
                    <button
                      type="button"
                      onClick={() => setChords('')}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-600 text-xs font-bold hover:bg-slate-100"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <textarea
                rows={6}
                value={chords}
                onChange={(e) => setChords(e.target.value)}
                placeholder="Scale: C Major&#10;Intro: C   G   Am   F&#10;Click 'Generate Chords Sheet' to create a chord template from your lyrics..."
                className="w-full p-3.5 rounded-xl border border-slate-300 bg-white font-mono text-xs text-slate-800"
              />
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#06295c]">Files</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="font-bold text-slate-600">Thumbnail (Auto from 1st Stanza)</label>
                    <button
                      type="button"
                      onClick={() => generateAutoThumbnail(lyrics1 || lyrics5, primaryLang, true)}
                      className="px-2.5 py-1 rounded-lg bg-[#06295c] text-white text-[11px] font-bold hover:bg-blue-900"
                    >
                      Generate Thumb
                    </button>
                  </div>
                  <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], setThumbnail)} />
                  {thumbnail && (
                    <div className="mt-2 space-y-1">
                      <img src={thumbnail} alt="Song thumbnail preview" className="w-full max-w-[260px] rounded-lg border border-slate-300 shadow-sm" />
                      <p className="text-emerald-700 text-[10px] truncate">{thumbnail.startsWith('data:') ? 'Auto-generated thumbnail ready' : thumbnail}</p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">PPT Upload</label>
                  <input type="file" accept=".ppt,.pptx,.pdf" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], setPptUrl)} />
                  {pptUrl && <p className="text-emerald-700 mt-1 truncate">{pptUrl}</p>}
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Presenter File Upload</label>
                  <input type="file" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], setPresenterUrl)} />
                  {presenterUrl && <p className="text-emerald-700 mt-1 truncate">{presenterUrl}</p>}
                </div>
              </div>
            </div>

            <div id="seo-section" className="border-t border-slate-200 pt-5 space-y-3 scroll-mt-20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#06295c]">
                  Regional Title &amp; SEO
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    autoFillTitlesAndSeo(lyrics1 || lyrics5, lyrics2, primaryLang);
                    document.getElementById('seo-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#06295c] text-white text-xs font-bold hover:bg-blue-900"
                >
                  Auto-Fill Regional Title &amp; SEO
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Regional Title (Tamil / Malayalam / Hindi / Telugu)</label>
                  <input value={tamilTitle} onChange={(e) => setTamilTitle(e.target.value)} placeholder="Regional Title" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">SEO Title</label>
                  <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="SEO Title" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">SEO Slug</label>
                  <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="seo-slug-here" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">SEO Keywords</label>
                  <input value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} placeholder="keyword1, keyword2, christ rhythm" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">SEO Description</label>
                  <textarea rows={2} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="SEO Description" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900" />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <button type="button" disabled={loading} onClick={() => submitSong('save')} className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition">
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button type="button" disabled={loading} onClick={() => submitSong('add_another')} className="w-full py-3 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm transition">
              Save and add another
            </button>
            <button type="button" disabled={loading} onClick={() => submitSong('continue')} className="w-full py-3 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-sm transition">
              Save and continue editing
            </button>
            <button type="button" onClick={() => setShowHistory((v) => !v)} className="w-full py-3 rounded-lg bg-slate-500 hover:bg-slate-600 text-white font-bold text-sm transition">
              History
            </button>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <label className="block text-xs font-bold text-slate-600">
                Song Views (Editable)
              </label>
              <input
                type="number"
                min={0}
                value={viewsCount}
                onChange={(e) => setViewsCount(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold text-[#06295c]"
              />
              <p className="text-[11px] text-slate-500">
                Real visits auto-increment (+1) on the song page.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => submitSong('continue', 'DRAFT')}
                className="py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition"
              >
                Hide
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => submitSong('continue', 'PUBLISHED')}
                className="py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
              >
                Publish
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  if (isEdit) {
                    submitSong('continue');
                  } else {
                    router.push('/admin/songs');
                  }
                }}
                className="py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  if (isEdit) {
                    handleDelete();
                  } else if (confirm('Clear all fields on this new song form?')) {
                    setTitle('');
                    setTamilTitle('');
                    setManualLetter('');
                    setLyrics1('');
                    setLyrics2('');
                    setLyrics3('');
                    setLyrics4('');
                    setLyrics5('');
                    setChords('');
                    setMessage('Form cleared.');
                  }
                }}
                className="py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition"
              >
                Delete
              </button>
            </div>
            {isEdit && initialSong?.slug && (
              <a href={`/song/${initialSong.slug}`} target="_blank" rel="noreferrer" className="block text-center w-full py-3 rounded-lg bg-slate-500 hover:bg-slate-600 text-white font-bold text-sm transition">
                View on site
              </a>
            )}

            {showHistory && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1.5">
                <div><strong>Published:</strong> {initialSong?.publishedAt ? new Date(initialSong.publishedAt).toLocaleDateString() : 'Auto'}</div>
                <div><strong>Last Viewed:</strong> {initialSong?.lastViewedAt ? new Date(initialSong.lastViewedAt).toLocaleDateString() : 'Auto'}</div>
                <div><strong>Total Views:</strong> {initialSong?.views ?? 0}</div>
                <div><strong>Uploaded By:</strong> {initialSong?.uploadedBy || 'Auto'}</div>
                <div><strong>Modified By:</strong> {initialSong?.lastModifiedBy || 'Auto'}</div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleBulk} className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <label className="block text-xs font-extrabold uppercase text-[#06295c]">
              Upload Excel (.xlsx / .xls) or CSV File (Auto-Converts with Transliteration &amp; Paragraph Breaks)
            </label>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => e.target.files?.[0] && handleExcelOrCsvFile(e.target.files[0])}
              className="text-xs"
            />
            <p className="text-[11px] text-slate-500">
              Columns supported: <code>title</code>, <code>tamilTitle</code>, <code>artist</code>, <code>category</code>, <code>language</code>, <code>lyrics</code>, <code>tamilLyrics</code>, <code>tanglishLyrics</code>, <code>englishLyrics</code>, <code>tags</code>, <code>status</code>.
            </p>
          </div>
          <textarea rows={12} value={bulkJson} onChange={(e) => setBulkJson(e.target.value)} className="w-full p-3.5 rounded-xl border border-slate-300 font-mono text-xs" />
          <button type="submit" disabled={loading} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
            {loading ? 'Importing...' : 'Import All Songs'}
          </button>
        </form>
      )}
    </div>
  );
}
