import PopularTrendingManager from '@/components/admin/PopularTrendingManager';

export const dynamic = 'force-dynamic';

export default function AdminPopularTrendingPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <PopularTrendingManager />
    </main>
  );
}
