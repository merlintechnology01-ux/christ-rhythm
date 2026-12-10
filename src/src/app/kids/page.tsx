import type { Metadata } from 'next';
import KidsZoneClient from '@/components/kids/KidsZoneClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Christ Kids - Stories, Songs, Memory Verses & Quiz',
  description: 'Fun Christian Bible stories, Sunday school songs, memory verses, and quizzes for kids.',
};

export default async function KidsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <KidsZoneClient initialTab={params.tab || 'stories'} />
    </div>
  );
}
