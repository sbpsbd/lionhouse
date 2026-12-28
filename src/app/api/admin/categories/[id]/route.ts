import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 2) return NextResponse.json({ error: "Category name is too short." }, { status: 400 });
      data.name = name;
    }
    if (body.slug !== undefined || body.name !== undefined) {
      const source = String(body.slug || body.name || "").trim();
      data.slug = source.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      if (!data.slug) return NextResponse.json({ error: "Enter a valid category slug or name." }, { status: 400 });
    }
    if (body.description !== undefined) data.description = String(body.description);
    if (body.image !== undefined) data.image = body.image ? String(body.image) : null;
    if (body.active !== undefined) data.active = Boolean(body.active);
    const category = await prisma.category.update({ where: { id }, data });
    return NextResponse.json({ category });
  } catch {
    return NextResponse.json({ error: "Could not update category." }, { status: 400 });
  }
}
export async function DELETE(_: Request, context: Context) {
  try {
    const { id } = await context.params;
    const category = await prisma.category.findUniqueOrThrow({ where: { id }, include: { _count: { select: { products: true } } } });
    if (category._count.products > 0) {
      await prisma.category.update({ where: { id }, data: { active: false } });
      return NextResponse.json({ archived: true, message: "Category has products and was disabled instead of deleted." });
    }
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete category." }, { status: 400 });
  }
}
