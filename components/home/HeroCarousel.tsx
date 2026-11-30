'use client';

import Link from 'next/link';
import { useState } from 'react';

interface HeroProps {
  verse: string;
  reference: string;
}

const slides = [
  {
    eyebrow: 'Let the Music',
    title: 'Touch Your Soul',
    subtitle: 'Worship God with Heart and Spirit',
  },
  {
    eyebrow: '1000 Praises &',
    title: 'Daily Worship',
    subtitle: 'Discover Tamil & English Christian Song Lyrics',
  },
];

export default function HeroCarousel({ verse, reference }: HeroProps) {
  const [idx, setIdx] = useState(0);
  const current = slides[idx];

  return (
    <section
      className="relative overflow-hidden border-b border-slate-200 bg-cover bg-center"
      style={{ backgroundImage: "url('/images/hero-cross.svg')" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 grid grid-cols-1 md:grid-cols-12 items-center gap-8">
        <div className="md:col-span-7 text-center md:text-left">
          <p className="text-xl sm:text-2xl font-semibold text-slate-900 mb-1">{current.eyebrow}</p>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-[#06295c] tracking-tight mb-3">
            {current.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-800 font-medium mb-7">{current.subtitle}</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            <Link
              href="/songs"
              className="bg-[#06295c] text-white px-6 py-3 rounded-full font-bold text-sm hover:bg-blue-900 transition shadow-md"
            >
              ▶ Listen Now
            </Link>
            <Link
              href="/songs"
              className="bg-white/95 text-[#06295c] border border-slate-300 px-6 py-3 rounded-full font-bold text-sm hover:bg-white transition shadow-sm"
            >
              ♫ Browse Songs
            </Link>
          </div>
        </div>

        <div className="md:col-span-5 flex flex-col items-center md:items-end text-center md:text-right">
          <div className="bg-white/85 backdrop-blur rounded-3xl p-6 sm:p-8 shadow-md border border-amber-200 max-w-sm">
            <blockquote className="text-lg sm:text-xl font-serif italic text-[#06295c] mb-2">
              &ldquo;{verse}&rdquo;
            </blockquote>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
              — {reference}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-2 pb-4">
        {slides.map((_, i) => (
          <button
            key={i}
            aria-label={`Slide ${i + 1}`}
            onClick={() => setIdx(i)}
            className={`h-2.5 rounded-full transition-all ${idx === i ? 'w-6 bg-[#06295c]' : 'w-2.5 bg-white/80'}`}
          />
        ))}
      </div>
    </section>
  );
}
