'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function PrayerRequestForm() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (message.trim().length < 10) {
      setFeedback({ type: 'err', text: 'Please share at least 10 characters in your prayer request.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/prayer-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          message: message.trim(),
          isPrivate,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setFeedback({
          type: 'ok',
          text: data.message || 'Thank you. Your prayer request has been securely received.',
        });
        setName('');
        setMessage('');
        setIsPrivate(true);
      } else {
        setFeedback({
          type: 'err',
          text: data.error || 'Could not submit right now. Your request was NOT saved.',
        });
      }
    } catch {
      setFeedback({
        type: 'err',
        text: 'Network error. Your prayer request was NOT saved. Please try again later.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div
        className="rounded-3xl p-6 sm:p-8 border shadow-lg mb-6 text-center"
        style={{
          background: 'linear-gradient(135deg, #071930 0%, #2a184a 60%, #0b2444 100%)',
          borderColor: 'rgba(245, 173, 66, 0.4)',
          color: '#ffffff',
        }}
      >
        <span
          className="inline-block px-3 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider mb-2"
          style={{ backgroundColor: '#f5ad42', color: '#071930' }}
        >
          Private &amp; Confidential
        </span>
        <h1 className="text-3xl font-black" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          Prayer Request
        </h1>
        <p className="text-sm mt-2 max-w-lg mx-auto" style={{ color: '#cbd5e1' }}>
          Share your prayer need with our ministry team. Requests are never published publicly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="cr-card border rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="prayer-name" className="cr-heading block text-sm font-extrabold mb-1.5">
            Your Name <span className="cr-subtext font-normal">(optional)</span>
          </label>
          <input
            id="prayer-name"
            type="text"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Leave blank to stay anonymous"
            className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
          />
        </div>

        <div>
          <label htmlFor="prayer-message" className="cr-heading block text-sm font-extrabold mb-1.5">
            Prayer Request Message <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <textarea
            id="prayer-message"
            required
            minLength={10}
            maxLength={2000}
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your prayer request here..."
            className="w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
          />
          <p className="cr-subtext text-[11px] mt-1">{message.length} / 2000 characters</p>
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-amber-500"
          />
          <span className="cr-heading text-xs sm:text-sm font-semibold">
            Keep this request private (admin ministry team only — never shown publicly)
          </span>
        </label>

        <div className="rounded-2xl p-3.5 border text-xs leading-relaxed" style={{ backgroundColor: 'rgba(245, 173, 66, 0.08)', borderColor: 'rgba(245, 173, 66, 0.35)' }}>
          <strong className="cr-heading">Privacy Notice:</strong>{' '}
          <span className="cr-subtext">
            Do not include sensitive personal information (such as phone numbers, home addresses, financial details, or medical IDs). Submissions are never published publicly and are restricted to authorized admins only.
          </span>
        </div>

        {feedback && (
          <div
            className="rounded-2xl p-4 text-xs sm:text-sm font-bold border"
            style={
              feedback.type === 'ok'
                ? { backgroundColor: '#dcfce7', borderColor: '#16a34a', color: '#14532d' }
                : { backgroundColor: '#fee2e2', borderColor: '#dc2626', color: '#7f1d1d' }
            }
          >
            {feedback.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-3 rounded-full text-sm font-extrabold shadow-md hover:brightness-105 transition cursor-pointer disabled:opacity-60"
            style={{ background: 'linear-gradient(90deg, #fbbf24 0%, #f5ad42 100%)', color: '#071930' }}
          >
            {submitting ? 'Submitting...' : 'Submit Prayer Request'}
          </button>
          <Link href="/" className="cr-subtext text-xs font-bold hover:underline">
            ← Back to Home
          </Link>
        </div>
      </form>
    </div>
  );
}
