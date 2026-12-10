import type { Metadata } from 'next';
import BibleDirectoryClient from '@/components/bible/BibleDirectoryClient';

export const metadata: Metadata = {
  title: 'Holy Bible - Tamil, English, Malayalam, Telugu & Hindi',
  description: 'Read all 66 books of the Bible across Tamil, English, Malayalam, Telugu, and Hindi with 365-day and 90-day study plans.',
};

export default async function BiblePage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <BibleDirectoryClient initialLang={params.lang || 'Tamil'} />
    </div>
  );
}
