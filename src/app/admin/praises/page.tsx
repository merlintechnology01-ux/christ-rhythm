import { prisma } from '@/lib/prisma';
import PraiseManagerClient from '@/components/admin/PraiseManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminPraisesPage() {
  const praises = await prisma.praise.findMany({ orderBy: { number: 'asc' } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">1000 Praises ({praises.length})</h1>
        <p className="text-sm text-slate-500">Add, edit, delete, or bulk import praises</p>
      </div>
      <PraiseManagerClient praises={praises} />
    </div>
  );
}
