import Link from 'next/link';

const KIDS_FOLDERS = [
  {
    title: '50 Bible Stories',
    subtitle: 'With Colour Pictures • 5 Languages',
    emoji: '📖',
    href: '/kids?tab=stories',
    bg: 'from-amber-400 to-orange-500',
  },
  {
    title: '50 Kids Songs',
    subtitle: 'Sunday School Action Songs • 5 Languages',
    emoji: '🎵',
    href: '/kids?tab=songs',
    bg: 'from-sky-400 to-blue-600',
  },
  {
    title: '50 Memory Verses',
    subtitle: 'Weekly Verses • Tamil, English, ML, TE, HI',
    emoji: '⭐',
    href: '/kids?tab=verses',
    bg: 'from-emerald-400 to-teal-600',
  },
  {
    title: '50 Bible Quiz',
    subtitle: 'Interactive Trivia & Score Tracker',
    emoji: '🎮',
    href: '/kids?tab=quiz',
    bg: 'from-purple-500 to-indigo-600',
  },
];

export default function ChristKidsSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 w-full">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-extrabold uppercase tracking-wider mb-2">
              Christ Kids Corner • 5 Languages
            </span>
            <h2 className="text-2xl font-extrabold text-[#06295c]">
              Christ Kids — Stories, Songs, Puzzles &amp; Colour Art
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              50 Bible Stories, 50 Kids Songs, 50 Memory Verses, 50 Quiz, 50 Puzzle Games &amp; 50 Story Colour Images.
            </p>
          </div>
          <Link
            href="/kids"
            className="px-5 py-2.5 rounded-full bg-[#06295c] hover:bg-blue-900 text-white text-xs font-bold transition shadow-sm"
          >
            Open Christ Kids &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {KIDS_FOLDERS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className={`group rounded-2xl bg-gradient-to-br ${item.bg} p-6 text-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition flex flex-col justify-between min-h-[175px]`}
            >
              <div className="text-4xl mb-3">{item.emoji}</div>
              <div>
                <h3 className="text-lg font-extrabold">{item.title}</h3>
                <p className="text-xs text-white/90 mt-1">{item.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
          <Link
            href="/kids?tab=puzzles"
            className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-5 text-white shadow-sm hover:shadow-md transition flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🧩</span>
              <div>
                <h3 className="text-base font-extrabold">50 Christian Puzzle Games</h3>
                <p className="text-xs text-indigo-100">Word Scramble, Bible Riddles, Verse Fill &amp; Emoji Stories</p>
              </div>
            </div>
            <span className="text-xs font-extrabold bg-white/20 px-3 py-1.5 rounded-full">Play &rarr;</span>
          </Link>

          <Link
            href="/kids?tab=colour"
            className="rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 p-5 text-white shadow-sm hover:shadow-md transition flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🎨</span>
              <div>
                <h3 className="text-base font-extrabold">50 Story Colour Images</h3>
                <p className="text-xs text-pink-100">Full-Colour Bible Pictures &amp; Tap-to-Colour Book</p>
              </div>
            </div>
            <span className="text-xs font-extrabold bg-white/20 px-3 py-1.5 rounded-full">Colour &rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
