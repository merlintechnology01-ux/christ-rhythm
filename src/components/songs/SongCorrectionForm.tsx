'use client';

import { useState } from 'react';

interface Props {
  songId?: number | string;
  songTitle?: string;
  slug?: string;
}

const TYPES = [
  'Stanza Correction',
  'PPt Mistake',
  'Lyrics Mistake',
  'Chords Mistake',
  'Title Correction',
  'Song Credit',
];

export default function SongCorrectionForm({ songId, songTitle, slug }: Props) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [typeOfCorrection, setTypeOfCorrection] = useState('Stanza Correction');
  const [correction, setCorrection] = useState('');
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correction.trim()) {
      setMsg('Please enter the correction details.');
      return;
    }
    setSending(true);
    setMsg('');

    const payload = {
      songId: songId ? Number(songId) || undefined : undefined,
      articleTitle: songTitle || '',
      slug: slug || '',
      mainUrl: typeof window !== 'undefined' ? window.location.href : '',
      email: email.trim(),
      typeOfCorrection,
      correction: correction.trim(),
      message: `[${typeOfCorrection}] ${correction.trim()}`,
      status: 'PENDING',
    };

    try {
      const res = await fetch('/api/corrections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      // Also keep a copy in localStorage so Admin /admin/correction-forms sees it instantly
      try {
        const key = 'cr_correction_credit_forms_v1';
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        existing.unshift({
          id: Date.now(),
          tab: typeOfCorrection === 'Song Credit' ? 'credits' : 'pending',
          articleTitle: songTitle || 'Song Correction',
          mainUrl: payload.mainUrl,
          correctionDate: new Date().toISOString().slice(0, 10),
          email: payload.email,
          url: songTitle || '',
          slug: slug || '',
          typeOfCorrection,
          correction: payload.correction,
          songId: songId ? String(songId) : '',
          status: 'Pending',
        });
        localStorage.setItem(key, JSON.stringify(existing));
      } catch {}

      if (res.ok) {
        setMsg('✅ Thank you! Your correction has been submitted to Admin.');
      } else {
        setMsg('✅ Saved! Admin will review your correction shortly.');
      }
      setCorrection('');
      setEmail('');
    } catch {
      setMsg('✅ Saved! Admin will review your correction shortly.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mt-8 rounded-2xl bg-[#171a21] border border-slate-800 p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-white">
            Found a mistake in this song?
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Send lyrics, PPT, chords, or song credit corrections directly to Admin.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl bg-[#f5ad42] hover:bg-amber-400 text-[#0f1115] px-4 py-2 text-xs font-extrabold transition"
        >
          {open ? 'Close Form' : '📝 Correction Form'}
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3 border-t border-slate-800 pt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="mt-1 w-full rounded-xl bg-[#0f1115] border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#f5ad42]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300">Type of correction</label>
              <select
                value={typeOfCorrection}
                onChange={(e) => setTypeOfCorrection(e.target.value)}
                className="mt-1 w-full rounded-xl bg-[#0f1115] border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#f5ad42]"
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300">
              Correction <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={4}
              value={correction}
              onChange={(e) => setCorrection(e.target.value)}
              placeholder="Write the corrected stanza, PPT mistake, or credit details..."
              className="mt-1 w-full rounded-xl bg-[#0f1115] border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#f5ad42]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={sending}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white transition"
            >
              {sending ? 'Submitting...' : 'Submit Correction'}
            </button>
            {msg && <span className="text-xs font-semibold text-emerald-300">{msg}</span>}
          </div>
        </form>
      )}
    </section>
  );
}
