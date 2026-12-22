'use client';

import Link from 'next/link';
import { useState } from 'react';

const LANGUAGES = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Hindi', 'Kannada', 'Bengali', 'Marathi', 'Odia', 'Assamese'];

export default function ArtistSubmissionForm() {
  const [name, setName] = useState('');
  const [language, setLanguage] = useState('Tamil');
  const [bio, setBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [socialLinks, setSocialLinks] = useState('');
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/artists/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          language,
          bio,
          photoUrl,
          youtubeUrl,
          socialLinks,
          permissionConfirmed,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setFeedback({ type: 'ok', text: data.message || 'Artist profile submitted for admin review.' });
        setName('');
        setBio('');
        setPhotoUrl('');
        setYoutubeUrl('');
        setSocialLinks('');
        setPermissionConfirmed(false);
      } else {
        setFeedback({ type: 'err', text: data.error || 'Submission was NOT saved.' });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error. Your submission was NOT saved.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6">
        <Link href="/artists" className="cr-heading text-xs font-extrabold hover:underline">
          ← Back to Artists
        </Link>
        <h1 className="cr-heading text-3xl font-black mt-2" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          Submit an Artist Profile
        </h1>
        <p className="cr-subtext text-sm mt-1">
          All submissions are reviewed by an admin before publishing. Only share authorized photos and verified info.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="cr-card border rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
        <div className="hidden" aria-hidden="true">
          <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="cr-heading block text-xs font-extrabold mb-1">Artist Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
            />
          </div>
          <div>
            <label className="cr-heading block text-xs font-extrabold mb-1">Primary Language *</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="cr-heading block text-xs font-extrabold mb-1">Short Biography (verified)</label>
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
            style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
          />
        </div>

        <div>
          <label className="cr-heading block text-xs font-extrabold mb-1">Authorized Photo URL (optional)</label>
          <input
            type="url"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
            style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
          />
        </div>

        <div>
          <label className="cr-heading block text-xs font-extrabold mb-1">Official YouTube Channel URL (optional)</label>
          <input
            type="url"
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/@..."
            className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
            style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
          />
        </div>

        <div>
          <label className="cr-heading block text-xs font-extrabold mb-1">Social Media Links (optional)</label>
          <input
            type="text"
            value={socialLinks}
            onChange={(e) => setSocialLinks(e.target.value)}
            placeholder="Instagram, Facebook, Website URLs"
            className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
            style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
          />
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            required
            checked={permissionConfirmed}
            onChange={(e) => setPermissionConfirmed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-amber-500"
          />
          <span className="cr-heading text-xs font-semibold">
            I confirm that all submitted details are accurate and that I have permission to share any photo URL or biography.
          </span>
        </label>

        {feedback && (
          <div
            className="rounded-2xl p-3.5 text-xs font-bold border"
            style={
              feedback.type === 'ok'
                ? { backgroundColor: '#dcfce7', borderColor: '#16a34a', color: '#14532d' }
                : { backgroundColor: '#fee2e2', borderColor: '#dc2626', color: '#7f1d1d' }
            }
          >
            {feedback.text}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 rounded-full text-sm font-extrabold cursor-pointer disabled:opacity-60"
          style={{ background: 'linear-gradient(90deg, #fbbf24 0%, #f5ad42 100%)', color: '#071930' }}
        >
          {submitting ? 'Submitting...' : 'Submit for Admin Review'}
        </button>
      </form>
    </div>
  );
}
