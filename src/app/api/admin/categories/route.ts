import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } });
    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }
}
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    if (name.length < 2 || !slug) return NextResponse.json({ error: "Enter a category name." }, { status: 400 });
    const category = await prisma.category.create({ data: { name, slug, description: String(body.description || ""), image: body.image ? String(body.image) : null } });
    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create category. Its slug may already exist." }, { status: 400 });
  }
}
