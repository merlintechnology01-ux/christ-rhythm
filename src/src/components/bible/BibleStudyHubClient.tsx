'use client';

import { useState } from 'react';
import Link from 'next/link';

const OT_BOOKS = [
  'Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth',
  '1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah',
  'Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah',
  'Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah',
  'Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi'
];

const NT_BOOKS = [
  'Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians',
  'Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians',
  '1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter',
  '1 John','2 John','3 John','Jude','Revelation'
];

const TOPICS = [
  { en: 'Ten Commandments', ta: 'பத்து கற்பனைகள்', q: 'Exodus 20' },
  { en: "The Lord's Prayer", ta: 'கர்த்தருடைய ஜெபம்', q: 'Matthew 6' },
  { en: 'The Beatitudes', ta: 'பாக்கியங்கள்', q: 'Matthew 5' },
  { en: 'Love Chapter', ta: 'அன்பின் அதிகாரம்', q: '1 Corinthians 13' },
  { en: 'Faith Chapter', ta: 'விசுவாச அதிகாரம்', q: 'Hebrews 11' },
  { en: 'Protection Psalm', ta: 'பாதுகாப்பு சங்கீதம்', q: 'Psalm 91' },
  { en: 'Shepherd Psalm', ta: 'மேய்ப்பர் சங்கீதம்', q: 'Psalm 23' },
  { en: 'Armor of God', ta: 'தேவ சர்வாயுதவர்க்கம்', q: 'Ephesians 6' },
  { en: 'Fruits of the Spirit', ta: 'ஆவியின் கனி', q: 'Galatians 5' },
  { en: 'Suffering Servant', ta: 'ஏசாயா 53', q: 'Isaiah 53' },
  { en: 'No Condemnation', ta: 'ரோமர் 8', q: 'Romans 8' },
  { en: 'Born Again', ta: 'யோவான் 3', q: 'John 3' },
];

const LANGUAGES = [
  { en: 'Tamil Bible', native: 'தமிழ்', href: '/bible?lang=Tamil' },
  { en: 'English Bible', native: 'English', href: '/bible?lang=English' },
  { en: 'Telugu Bible', native: 'తెలుగు', href: '/bible?lang=Telugu' },
  { en: 'Malayalam Bible', native: 'മലയാളം', href: '/bible?lang=Malayalam' },
  { en: 'Hindi Bible', native: 'हिंदी', href: '/bible?lang=Hindi' },
];

const TOOLS = [
  { label: 'Reading Plans (365 / 90 Days)', href: '/bible-plan', icon: '📅' },
  { label: 'Verse Image Maker', href: '/verse-image', icon: '🖼️' },
  { label: 'Bible Presenter (Church)', href: '/bible/presenter', icon: '📽️' },
  { label: 'Daily Bible Quiz', href: '/quiz', icon: '❓' },
  { label: 'Daily Devotion', href: '/devotion', icon: '✨' },
  { label: '1000 Praises', href: '/praises', icon: '🙏' },
];

export default function BibleStudyHubClient() {
  const [testament, setTestament] = useState<'OT' | 'NT'>('OT');
  const books = testament === 'OT' ? OT_BOOKS : NT_BOOKS;

  return (
    <div className="min-h-screen bg-[#0f1115] text-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
              Holy Bible Study Hub
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">
              வேதாகம படிப்பு மையம்
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              66 books, key chapters, 5 languages, reading plans, presenter &amp; verse images.
            </p>
          </div>
          <Link
            href="/bible"
            className="rounded-xl bg-[#f5ad42] hover:bg-amber-400 text-[#0f1115] font-bold text-sm px-5 py-2.5 transition"
          >
            Open Bible Reader →
          </Link>
        </div>

        {/* 5 Languages */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {LANGUAGES.map((l) => (
            <Link
              key={l.en}
              href={l.href}
              className="rounded-2xl bg-[#171a21] border border-slate-800 hover:border-[#f5ad42] p-4 text-center transition"
            >
              <span className="block text-lg font-extrabold text-white">{l.native}</span>
              <span className="block text-xs text-slate-400 mt-0.5">{l.en}</span>
            </Link>
          ))}
        </div>

        {/* Study Tools */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {TOOLS.map((t) => (
            <Link
              key={t.label}
              href={t.href}
              className="flex items-center gap-3 rounded-xl bg-[#171a21] border border-slate-800 hover:border-[#f5ad42]/80 px-4 py-3.5 text-xs sm:text-sm font-bold text-slate-100 transition"
            >
              <span className="text-lg">{t.icon}</span>
              <span>{t.label}</span>
            </Link>
          ))}
        </div>

        {/* Key Passages & Topics */}
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-white">Popular Passages &amp; Topics</h2>
          <div className="flex flex-wrap gap-2.5">
            {TOPICS.map((t) => (
              <Link
                key={t.en}
                href={`/bible?search=${encodeURIComponent(t.q)}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#171a21] border border-slate-800 hover:border-[#f5ad42] px-4 py-2 text-xs sm:text-sm font-bold text-white transition"
              >
                <span>{t.en}</span>
                <span className="text-[#f5ad42] font-semibold">{t.ta}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* 66 Books Quick Jump */}
        <div className="rounded-2xl bg-[#171a21] border border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-white">All 66 Books</h2>
            <div className="inline-flex rounded-xl bg-[#0f1115] p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setTestament('OT')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                  testament === 'OT' ? 'bg-[#f5ad42] text-[#0f1115]' : 'text-slate-300 hover:text-white'
                }`}
              >
                Old Testament (39)
              </button>
              <button
                type="button"
                onClick={() => setTestament('NT')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                  testament === 'NT' ? 'bg-[#f5ad42] text-[#0f1115]' : 'text-slate-300 hover:text-white'
                }`}
              >
                New Testament (27)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {books.map((book) => (
              <Link
                key={book}
                href={`/bible?search=${encodeURIComponent(book + ' 1')}`}
                className="rounded-xl bg-[#0f1115] border border-slate-800 hover:border-[#f5ad42]/70 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition truncate"
              >
                {book}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
