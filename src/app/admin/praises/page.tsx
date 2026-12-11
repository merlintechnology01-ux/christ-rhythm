import { prisma } from '@/lib/prisma';
import AdminPraisesClean from '@/components/praises/AdminPraisesClean';

export const dynamic = 'force-dynamic';

export default async function AdminPraisesPage() {
  let praises: Array<{
    id: number;
    number: number;
    title: string;
    tamilText: string | null;
  }> = [];

  try {
    praises = await prisma.praise.findMany({
      orderBy: { number: 'asc' },
      select: {
        id: true,
        number: true,
        title: true,
        tamilText: true,
      },
    });
  } catch (err) {
    console.error('AdminPraisesPage DB warning:', err);
  }

  return <AdminPraisesClean initialPraises={praises} />;
}
