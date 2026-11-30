'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const LANG_SETS: Record<string, string[]> = {
  Tamil: ['Tamil', 'Tanglish', 'Tamil + Tanglish', 'Tamil + English', 'English'],
  Malayalam: ['Malayalam', 'Manglish', 'Malayalam + Manglish', 'Malayalam + English', 'English'],
  Hindi: ['Hindi', 'Hindish', 'Hindi + Hindish', 'Hindi + English', 'English'],
  Telugu: ['Telugu', 'Telugish', 'Telugu + Telugish', 'Telugu + English', 'English'],
  English: ['English'],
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
  const [artistName, setArtistName] = useState(initialSong?.artist?.name || 'Christ Rhythm');
  const [category, setCategory] = useState(initialSong?.category?.name || categories[0]?.name || 'Worship');
  const [primaryLang, setPrimaryLang] = useState(initialSong?.language || 'Tamil');
  const [status, setStatus] = useState<'PUBLISHED' | 'DRAFT'>(initialSong?.status || 'PUBLISHED');
  const [tags, setTags] = useState(initialSong?.tags || 'worship, praise');

  const langOptions = LANG_SETS[primaryLang] || LANG_SETS.Tamil;
  const [selectedLangs, setSelectedLangs] = useState<string[]>(
    initialSong?.languageTypes ? initialSong.languageTypes.split(',') : [langOptions[0]]
  );

  const [lyrics1, setLyrics1] = useState(initialSong?.tamilLyrics || initialSong?.lyrics || '');
  const [lyrics2, setLyrics2] = useState(initialSong?.tanglishLyrics || '');
  const [lyrics3, setLyrics3] = useState(initialSong?.tamilTanglishLyrics || '');
  const [lyrics4, setLyrics4] = useState(initialSong?.tamilEnglishLyrics || '');
  const [lyrics5, setLyrics5] = useState(initialSong?.englishLyrics || '');

  const [thumbnail, setThumbnail] = useState(initialSong?.thumbnail || '');
  const [pptUrl, setPptUrl] = useState(initialSong?.pptUrl || '');
  const [presenterUrl, setPresenterUrl] = useState(initialSong?.presenterUrl || '');

  const [seoTitle, setSeoTitle] = useState(initialSong?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialSong?.seoDescription || '');
  const [seoKeywords, setSeoKeywords] = useState(initialSong?.seoKeywords || '');
  const [slug, setSlug] = useState(initialSong?.slug || '');

  const [bulkJson, setBulkJson] = useState('[{"title":"Amazing Grace","category":"Worship","lyrics":"Amazing grace..."}]');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePrimaryLangChange = (nextLang: string) => {
    setPrimaryLang(nextLang);
    const nextOpts = LANG_SETS[nextLang] || LANG_SETS.Tamil;
    setSelectedLangs([nextOpts[0]]);
  };

  const toggleLang = (lang: string) => {
    setSelectedLangs((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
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

  const submitSong = async (targetStatus: 'DRAFT' | 'PUBLISHED', stayHere = false) => {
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
          status: targetStatus,
          tags,
          language: primaryLang,
          languageTypes: selectedLangs.join(','),
          lyrics: lyrics1 || lyrics5 || lyrics2 || lyrics3 || lyrics4,
          tamilLyrics: lyrics1,
          tanglishLyrics: lyrics2,
          tamilTanglishLyrics: lyrics3,
          tamilEnglishLyrics: lyrics4,
          englishLyrics: lyrics5,
          thumbnail,
          pptUrl,
          presenterUrl,
          seoTitle,
          seoDescription,
          seoKeywords,
          slug: slug || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Failed to save song');
      } else if (stayHere) {
        setMessage(`Saved "${data.title}" (${targetStatus})!`);
        if (!isEdit) router.push(`/admin/songs/${data.id}/edit`);
      } else {
        router.push('/admin/songs');
        router.refresh();
      }
    } catch {
      setMessage('Unexpected error saving song');
    } finally {
      setLoading(false);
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

  const lyricBoxes = [
    [langOptions[0] ? `${langOptions[0]} Lyrics` : 'Primary Lyrics', lyrics1, setLyrics1],
    [langOptions[1] ? `${langOptions[1]} Lyrics` : null, lyrics2, setLyrics2],
    [langOptions[2] ? `${langOptions[2]} Lyrics` : null, lyrics3, setLyrics3],
    [langOptions[3] ? `${langOptions[3]} Lyrics` : null, lyrics4, setLyrics4],
    [langOptions[4] ? `${langOptions[4]} Lyrics` : null, lyrics5, setLyrics5],
  ].filter(([label]) => Boolean(label)) as [string, string, (v: string) => void][];

  return (
    <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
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
            Bulk Import (100+ Songs JSON)
          </button>
        </div>
      )}

      {message && (
        <div className="p-3 bg-blue-50 border border-blue-200 text-[#06295c] rounded-xl text-sm font-medium">
          {message}
        </div>
      )}

      {mode === 'single' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Song Title *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Regional Title ({primaryLang})</label>
              <input value={tamilTitle} onChange={(e) => setTamilTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Artist *</label>
              <input value={artistName} onChange={(e) => setArtistName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Category *</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Language *</label>
              <select value={primaryLang} onChange={(e) => handlePrimaryLangChange(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Tamil">Tamil</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Hindi">Hindi</option>
                <option value="Telugu">Telugu</option>
                <option value="English">English</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Song Status *</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="PUBLISHED">Published (Recent Songs)</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Tags</label>
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="worship, praise" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-2">Language Type ({primaryLang})</label>
            <div className="flex flex-wrap gap-4">
              {langOptions.map((lang) => (
                <label key={lang} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={selectedLangs.includes(lang)} onChange={() => toggleLang(lang)} />
                  <span>{lang}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#06295c]">All Lyrics in One Page</h3>
            {lyricBoxes.map(([label, val, setter]) => (
              <div key={label}>
                <label className="block text-xs font-bold text-slate-600 mb-1">{label}</label>
                <textarea rows={4} value={val} onChange={(e) => setter(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#06295c]">Files</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Thumbnail Upload</label>
                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], setThumbnail)} />
                {thumbnail && <p className="text-emerald-700 mt-1 truncate">{thumbnail}</p>}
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

          <div className="border-t border-slate-200 pt-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#06295c]">SEO</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="SEO Title" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug (auto if blank)" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="SEO Description" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} placeholder="SEO Keywords" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 bg-slate-50 rounded-xl p-4 text-xs text-slate-600 grid grid-cols-2 md:grid-cols-5 gap-2">
            <div><strong>Published:</strong> {initialSong?.publishedAt ? new Date(initialSong.publishedAt).toLocaleDateString() : 'Auto'}</div>
            <div><strong>Last Viewed:</strong> {initialSong?.lastViewedAt ? new Date(initialSong.lastViewedAt).toLocaleDateString() : 'Auto'}</div>
            <div><strong>Total Views:</strong> {initialSong?.views ?? 'Auto'}</div>
            <div><strong>Uploaded By:</strong> {initialSong?.uploadedBy || 'Auto'}</div>
            <div><strong>Modified By:</strong> {initialSong?.lastModifiedBy || 'Auto'}</div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button type="button" disabled={loading} onClick={() => submitSong('DRAFT', false)} className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-50">
              SAVE
            </button>
            <button type="button" disabled={loading} onClick={() => submitSong(status, true)} className="px-5 py-2.5 rounded-xl bg-amber-400 text-[#06295c] text-sm font-bold hover:bg-amber-300">
              SAVE &amp; CONTINUE
            </button>
            <button type="button" disabled={loading} onClick={() => submitSong('PUBLISHED', false)} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
              {loading ? 'Saving...' : 'PUBLISH'}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleBulk} className="space-y-4">
          <textarea rows={12} value={bulkJson} onChange={(e) => setBulkJson(e.target.value)} className="w-full p-3.5 rounded-xl border border-slate-300 font-mono text-xs" />
          <button type="submit" disabled={loading} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
            {loading ? 'Importing...' : 'Import All Songs'}
          </button>
        </form>
      )}
    </div>
  );
}
