import { prisma } from '@/lib/prisma';
import QuoteManagerClient from '@/components/admin/QuoteManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminQuotesPage() {
  const quotes = await prisma.quote.findMany({ orderBy: { id: 'desc' } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#06295c]">Quotes Marquee ({quotes.length})</h1>
        <p className="text-sm text-slate-500">Manage the auto-scrolling quote cards on the home page</p>
      </div>
      <QuoteManagerClient quotes={quotes} />
    </div>
  );
}
