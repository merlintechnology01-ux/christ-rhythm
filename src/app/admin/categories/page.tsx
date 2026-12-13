import { prisma } from '@/lib/prisma';
import { decodeCategoryMeta } from '@/lib/categoryMeta';
import CategoriesManager from '@/components/admin/CategoriesManager';
import TagFoldersManager from '@/components/admin/TagFoldersManager';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { songs: true } } },
    orderBy: { id: 'asc' },
  });

  const rows = categories.map((c) => {
    const meta = decodeCategoryMeta(c.description);
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: meta.desc,
      tags: meta.tags,
      status: meta.status,
      songsCount: c._count.songs,
    };
  });

  const categoryNames = rows.map((r) => r.name);

  return (
    <div className="space-y-6">
      <CategoriesManager initialCategories={rows} />
      <TagFoldersManager categoryNames={categoryNames} />
    </div>
  );
}
