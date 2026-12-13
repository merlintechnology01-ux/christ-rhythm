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

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: 'Invalid category id' }, { status: 400 });
    }

    const current = await prisma.category.findUnique({ where: { id } });
    if (!current) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    const body = await req.json();
    const curMeta = decodeCategoryMeta(current.description);

    const nextName =
      typeof body.name === 'string' && body.name.trim()
        ? body.name.trim()
        : current.name;

    let nextSlug = current.slug;
    if (typeof body.slug === 'string' && body.slug.trim()) {
      const candidate = slugifyCategory(body.slug);
      if (candidate !== current.slug) {
        const clash = await prisma.category.findUnique({ where: { slug: candidate } });
        nextSlug = clash ? `${candidate}-${id}` : candidate;
      }
    }

    const nextMeta = {
      desc: typeof body.description === 'string' ? body.description : curMeta.desc,
      tags: body.tags !== undefined ? parseTagsInput(body.tags) : curMeta.tags,
      status:
        body.status === 'HIDDEN' || body.status === 'PUBLISHED'
          ? body.status
          : curMeta.status,
    };

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: nextName,
        slug: nextSlug,
        description: encodeCategoryMeta(nextMeta),
      },
      include: { _count: { select: { songs: true } } },
    });

    return NextResponse.json({ category: serialize(updated) });
  } catch (err) {
    console.error('PATCH /api/admin/categories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: 'Invalid category id' }, { status: 400 });
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error('DELETE /api/admin/categories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
