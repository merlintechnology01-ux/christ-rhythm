export default function SongLyricsViewer({ lyrics, chords }: { lyrics: string; chords?: string | null }) {
  return (
    <div className="space-y-6">
      {chords && (
        <div className="p-4 bg-slate-50 border-l-4 border-[#06295c] rounded-r-xl">
          <h3 className="text-xs font-bold text-slate-600 uppercase mb-2">Chords</h3>
          <pre className="font-mono text-sm text-slate-800 whitespace-pre-wrap">{chords}</pre>
        </div>
      )}
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Lyrics</h3>
        <div className="text-slate-800 whitespace-pre-wrap leading-relaxed text-base">{lyrics}</div>
      </div>
    </div>
  );
}
