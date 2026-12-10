import type { Metadata } from 'next';
import BibleStudyPlansClient from '@/components/bible/BibleStudyPlansClient';

export const metadata: Metadata = {
  title: '365 & 90-Day Bible Study Plans (Tamil & English)',
  description: 'Read through the entire 66-book Bible in 365 days or 90 days with Tamil and English daily checklists.',
};

export default function PublicBiblePlanPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <BibleStudyPlansClient />
    </div>
  );
}
