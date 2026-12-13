import DailyDevotionManager from '@/components/admin/DailyDevotionManager';

export const dynamic = 'force-dynamic';

export default function AdminDevotionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">Daily Devotion</h1>
        <p className="text-sm text-slate-500">
          Add, Edit, Publish/Live, Hide, or Delete daily devotion messages and closing prayers.
        </p>
      </div>
      <DailyDevotionManager />
    </div>
  );
}
