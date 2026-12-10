import Link from 'next/link';

const KIDS_FOLDERS = [
  {
    title: 'Bible Stories',
    subtitle: "Noah's Ark, David & Goliath, Daniel",
    emoji: '📖',
    href: '/kids?tab=stories',
    bg: 'from-amber-400 to-orange-500',
  },
  {
    title: 'Kids Worship Songs',
    subtitle: 'Sunday School Action Songs & Rhymes',
    emoji: '🎵',
    href: '/kids?tab=songs',
    bg: 'from-sky-400 to-blue-600',
  },
  {
    title: 'Memory Verses',
    subtitle: 'Easy Weekly Verses for Little Hearts',
    emoji: '⭐',
    href: '/kids?tab=verses',
    bg: 'from-emerald-400 to-teal-600',
  },
  {
    title: 'Bible Quiz & Fun',
    subtitle: 'Interactive Games & Activities',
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
              Christ Kids Corner
            </span>
            <h2 className="text-2xl font-extrabold text-[#06295c]">
              Christ Kids — Stories, Songs &amp; Activities
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Joyful Bible learning, Sunday School songs, and fun activities for children.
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
      </div>
    </section>
  );
}
