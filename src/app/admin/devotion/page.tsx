import { BUILTIN_DEVOTIONS } from '@/lib/dailyDevotionData';
import DailyDevotionManager from '@/components/admin/DailyDevotionManager';

export const dynamic = 'force-dynamic';

export default function AdminDevotionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">
          Daily Devotion, கவிதை &amp; கதைகள் ({BUILTIN_DEVOTIONS.length})
        </h1>
        <p className="text-sm text-slate-500">
          Open, Add, Edit, Publish/Live, Hide, or Delete all devotions, poems, short stories, and Bible commentaries.
        </p>
      </div>
      <DailyDevotionManager initialEntries={BUILTIN_DEVOTIONS} />
    </div>
  );
}
