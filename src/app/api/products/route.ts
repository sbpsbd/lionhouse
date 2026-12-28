import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q");
  try {
    const products = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        ...(category ? { category: { slug: category } } : {}),
        ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {})
      },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }]
    });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Catalog is not configured yet. Set DATABASE_URL and run Prisma migrations." }, { status: 503 });
  }
}
