import { prisma } from '@/lib/prisma';
import PraisesClient from '@/components/praises/PraisesClient';

export const dynamic = 'force-dynamic';

export default async function PraisesPage() {
  let praises: Array<{
    id: number;
    number: number;
    title: string;
    tamilText: string | null;
    reference: string | null;
  }> = [];

  try {
    praises = await prisma.praise.findMany({
      orderBy: { number: 'asc' },
      select: {
        id: true,
        number: true,
        title: true,
        tamilText: true,
        reference: true,
      },
    });
  } catch (err) {
    console.error('PraisesPage DB warning:', err);
  }

  return (
    <main className="min-h-screen bg-slate-950">
      <PraisesClient initialPraises={praises} />
    </main>
  );
}
