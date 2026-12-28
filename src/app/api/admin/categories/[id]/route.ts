import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.slug !== undefined) data.slug = String(body.slug).trim();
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
