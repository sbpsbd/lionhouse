import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const products = await prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    const price = Number(body.price);
    const stock = Math.floor(Number(body.stock || 0));
    if (name.length < 2 || !slug || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) {
      return NextResponse.json({ error: "Enter a product name, valid price and stock quantity." }, { status: 400 });
    }
    const product = await prisma.product.create({
      data: {
        name, slug, description: String(body.description || ""), price, stock,
        status: body.status === "DRAFT" ? "DRAFT" : "ACTIVE",
        featured: Boolean(body.featured), images: Array.isArray(body.images) ? body.images.map(String).slice(0, 8) : [], categoryId: body.categoryId || null
      }
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create product. Check that its slug is unique and the database is ready." }, { status: 400 });
  }
}
