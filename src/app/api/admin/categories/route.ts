import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  decodeCategoryMeta,
  encodeCategoryMeta,
  parseTagsInput,
  slugifyCategory,
} from '@/lib/categoryMeta';

export const dynamic = 'force-dynamic';

function serialize(c: {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  _count: { songs: number };
}) {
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
}

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { songs: true } } },
      orderBy: { id: 'asc' },
    });
    return NextResponse.json({ categories: categories.map(serialize) });
  } catch (err) {
    console.error('GET /api/admin/categories error:', err);
    return NextResponse.json({ error: 'Failed to load categories' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Category name is required' }, { status: 400 });
    }
    let slug = slugifyCategory(body.slug || name);
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const description = encodeCategoryMeta({
      desc: String(body.description || ''),
      tags: parseTagsInput(body.tags),
      status: body.status === 'HIDDEN' ? 'HIDDEN' : 'PUBLISHED',
    });

    const created = await prisma.category.create({
      data: { name, slug, description },
      include: { _count: { select: { songs: true } } },
    });

    return NextResponse.json({ category: serialize(created) }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/categories error:', err);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
