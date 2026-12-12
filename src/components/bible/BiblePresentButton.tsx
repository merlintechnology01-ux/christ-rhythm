'use client';

import { useRouter } from 'next/navigation';

export default function BiblePresentButton({
  title = 'Bible',
  verses,
}: {
  title?: string;
  verses?: string[];
}) {
  const router = useRouter();

  const openPresenter = () => {
    try {
      sessionStorage.setItem('cr_bible_presenter_title', title);
      if (verses && verses.length > 0) {
        sessionStorage.setItem('cr_bible_presenter_verses', verses.join('\n\n'));
      } else {
        const blocks = Array.from(document.querySelectorAll<HTMLElement>('main p, main li, main div'))
          .filter((el) => !el.querySelector('p, li, div'))
          .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
          .filter((t) => /^\d{1,3}[\s.:)]+\S{4,}/.test(t));
        if (blocks.length > 0) {
          sessionStorage.setItem('cr_bible_presenter_verses', blocks.join('\n\n'));
        }
      }
    } catch {
      // ignore
    }
    router.push('/bible/presenter');
  };

  return (
    <button
      type="button"
      onClick={openPresenter}
      className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-1.5 text-xs font-extrabold text-[#06295c] hover:bg-amber-300 transition shadow-sm"
    >
      🖥️ Present
    </button>
  );
}
