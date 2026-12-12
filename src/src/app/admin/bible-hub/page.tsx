import Link from 'next/link';

export const metadata = {
  title: 'Admin — Bible Hub & Presenter | Christ Rhythm',
};

export default function AdminBibleHubPage() {
  const items = [
    {
      title: 'Bible Study Hub (Public)',
      desc: '66 Books (OT/NT), 12 popular passages, 5 languages & quick links.',
      href: '/bible/hub',
      cta: 'Open Hub →',
    },
    {
      title: 'Bible Reader',
      desc: 'Main Bible reader with Tamil, English, Malayalam, Telugu & Hindi.',
      href: '/bible',
      cta: 'Open Bible →',
    },
    {
      title: 'Bible Presenter (Church Mode)',
      desc: 'Full-screen church projection mode for Bible verses.',
      href: '/bible/presenter',
      cta: 'Open Presenter →',
    },
    {
      title: 'Reading Plans (365 / 90 Days)',
      desc: 'Daily structured Bible reading plans.',
      href: '/bible-plan',
      cta: 'Open Plans →',
    },
    {
      title: 'Verse Images',
      desc: 'Create 1:1 Post & 9:16 Story images from Bible verses.',
      href: '/admin/verse-images',
      cta: 'Open Verse Images →',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0f1115] text-white p-6 sm:p-8 space-y-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#f5ad42]">
              Admin Dashboard
            </p>
            <h1 className="text-2xl font-extrabold mt-0.5">
              Bible Hub &amp; Presenter
            </h1>
          </div>
          <Link
            href="/admin"
            className="rounded-lg bg-[#f5ad42] text-[#0f1115] px-4 py-2 text-xs font-bold hover:bg-amber-400 transition"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-[#171a21] border border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <h2 className="text-base font-extrabold text-white">{item.title}</h2>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
              </div>
              <Link
                href={item.href}
                className="self-start rounded-lg bg-[#3b2a82] hover:bg-[#4c37a3] px-4 py-2 text-xs font-bold text-white transition"
              >
                {item.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
