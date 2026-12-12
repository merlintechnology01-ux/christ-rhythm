'use client';

import Link from 'next/link';

const TOOLS = [
  {
    icon: '📽',
    title: 'Bible Presenter',
    sub: 'Full-screen church projection mode',
    href: '/bible/presenter',
    accent: 'hover:border-sky-400/70',
  },
  {
    icon: '🖥',
    title: 'PPT Presenter',
    sub: 'Project song lyrics smoothly',
    href: '/ppt-presenter',
    accent: 'hover:border-amber-400/70',
  },
  {
    icon: '🖼',
    title: 'Verse Image Maker',
    sub: 'Create & download 1080×1080 cards',
    href: '/verse-image',
    accent: 'hover:border-purple-400/70',
  },
  {
    icon: '✨',
    title: 'Daily Devotion',
    sub: 'Devotion, கவிதை, கதை & விளக்கவுரை',
    href: '/devotion',
    accent: 'hover:border-emerald-400/70',
  },
];

export default function ChurchToolsShowcase() {
  return (
    <section className="w-full bg-[#0d1017] border-t border-slate-800/80 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400">
            For churches &amp; daily worship
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            Ministry &amp; Presenter Tools
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOOLS.map((t) => (
            <Link
              key={t.title}
              href={t.href}
              className={`rounded-2xl bg-[#151822] border border-slate-800 ${t.accent} p-5 transition hover:-translate-y-0.5`}
            >
              <span className="text-2xl">{t.icon}</span>
              <h3 className="text-base font-extrabold text-white mt-3">{t.title}</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{t.sub}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
