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
      if (name.length < 2) return NextResponse.json({ error: "Product name is too short." }, { status: 400 });
      data.name = name;
    }
    if (body.slug !== undefined || body.name !== undefined) {\n      const source = String(body.slug || body.name || "").trim();\n      data.slug = source.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");\n      if (!data.slug) return NextResponse.json({ error: "Enter a valid product slug or name." }, { status: 400 });\n    }
    if (body.description !== undefined) data.description = String(body.description);
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0) return NextResponse.json({ error: "Price must be greater than zero." }, { status: 400 });
      data.price = price;
    }
    if (body.stock !== undefined) {
      const stock = Number(body.stock);
      if (!Number.isInteger(stock) || stock < 0) return NextResponse.json({ error: "Stock must be zero or more." }, { status: 400 });
      data.stock = stock;
    }
    if (body.status !== undefined) {
      if (!["DRAFT", "ACTIVE", "ARCHIVED"].includes(body.status)) return NextResponse.json({ error: "Invalid product status." }, { status: 400 });
      data.status = body.status;
    }
    if (body.featured !== undefined) data.featured = Boolean(body.featured);
    if (body.images !== undefined) {
      if (!Array.isArray(body.images) || body.images.length > 8 || body.images.some((v: unknown) => typeof v !== "string" || !/^https:\/\//.test(v))) return NextResponse.json({ error: "Images must be secure HTTPS URLs (maximum 8)." }, { status: 400 });
      data.images = body.images;
    }
    if (body.categoryId !== undefined) data.categoryId = body.categoryId || null;
    const product = await prisma.product.update({ where: { id }, data });
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ error: "Could not update product. Check the slug and database." }, { status: 400 });
  }
}
export async function DELETE(_: Request, context: Context) {
  try {
    const { id } = await context.params;
    const linkedOrders = await prisma.orderItem.count({ where: { productId: id } });
    if (linkedOrders) {
      const product = await prisma.product.update({ where: { id }, data: { status: "ARCHIVED" } });
      return NextResponse.json({ product, archived: true, message: "This product has order history, so it was archived instead of deleted." });
    }
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete product." }, { status: 400 });
  }
}
