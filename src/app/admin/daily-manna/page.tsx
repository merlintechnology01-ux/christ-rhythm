'use client';

import { useState } from 'react';
import Link from 'next/link';

const MANNA_LANGS = [
  'Tamil',
  'English',
  'Telugu',
  'Malayalam',
  'Hindi',
  'Kannada',
  'Bengali',
  'Marathi',
  'Odia',
  'Assamese',
] as const;

type MannaLang = (typeof MANNA_LANGS)[number];

export default function AdminDailyMannaPage() {
  const [language, setLanguage] = useState<MannaLang>('Tamil');
  const [reference, setReference] = useState('');
  const [verseText, setVerseText] = useState('');
  const [translatedMap, setTranslatedMap] = useState<Record<string, { ref: string; verse: string }>>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleAutoTranslateAll = async () => {
    if (!verseText.trim()) {
      setMessage('Enter a Bible verse first to translate into all 10 languages.');
      return;
    }
    setLoading(true);
    setMessage('Translating into all 10 languages...');
    const next: Record<string, { ref: string; verse: string }> = {};
    for (const lang of MANNA_LANGS) {
      if (lang === language) {
        next[lang] = { ref: reference.trim(), verse: verseText.trim() };
        continue;
      }
      try {
        const res = await fetch('/api/daily-manna/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetLanguage: lang,
            texts: [reference.trim() || 'Verse', verseText.trim()],
          }),
        });
        const data = await res.json();
        const tr = Array.isArray(data?.translations) ? data.translations : [];
        next[lang] = {
          ref: tr[0] || reference.trim(),
          verse: tr[1] || verseText.trim(),
        };
      } catch {
        next[lang] = { ref: reference.trim(), verse: verseText.trim() };
      }
    }
    setTranslatedMap(next);
    setLoading(false);
    setMessage('Translated into all 10 languages! You can edit any box below.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#06295c]">Daily Manna Manager</h1>
          <p className="text-xs text-slate-500">
            Manage and auto-translate Daily Manna verses across all 10 languages.
          </p>
        </div>
        <Link
          href="/daily-manna"
          target="_blank"
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
        >
          View Public Daily Manna Page &rarr;
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {MANNA_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLanguage(l)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                language === l
                  ? 'bg-[#06295c] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {message && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-bold text-[#06295c]">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Bible Reference ({language})
            </label>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g., Psalm 23:1"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              disabled={loading}
              onClick={handleAutoTranslateAll}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {loading ? 'Translating...' : 'Auto-Translate to All 10 Languages'}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Daily Verse ({language})
          </label>
          <textarea
            rows={4}
            value={verseText}
            onChange={(e) => setVerseText(e.target.value)}
            placeholder="Paste today's Daily Manna verse..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>
      </div>

      {Object.keys(translatedMap).length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#06295c]">
            All 10 Languages Preview &amp; Edit
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MANNA_LANGS.map((l) => (
              <div key={l} className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="text-xs font-extrabold text-[#06295c]">{l}</div>
                <input
                  value={translatedMap[l]?.ref || ''}
                  onChange={(e) =>
                    setTranslatedMap((prev) => ({
                      ...prev,
                      [l]: { ref: e.target.value, verse: prev[l]?.verse || '' },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
                <textarea
                  rows={3}
                  value={translatedMap[l]?.verse || ''}
                  onChange={(e) =>
                    setTranslatedMap((prev) => ({
                      ...prev,
                      [l]: { ref: prev[l]?.ref || '', verse: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
