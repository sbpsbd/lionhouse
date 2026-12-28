import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
  try {
    const categories = await prisma.category.findMany({ where: { active: true }, select: { id: true, name: true, slug: true, image: true }, orderBy: { name: "asc" } });
    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json({ error: "Categories are not configured." }, { status: 503 });
  }
}
