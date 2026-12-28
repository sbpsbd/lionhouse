import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type CheckoutItem = { productId: string; quantity: number };

function normalizeBangladeshPhone(value: unknown): string | null {
  const compact = String(value ?? "").trim().replace(/[\s()-]/g, "");
  const local = compact.replace(/^\+?88/, "");
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}

function validCustomerName(value: string): boolean {
  const name = value.trim();
  const letters = name.match(/[\p{L}\p{M}]/gu) ?? [];
  return name.length >= 2 && name.length <= 80 && letters.length >= 2 &&
    /^[\p{L}\p{M}\s.'-]+$/u.test(name);
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Please provide valid checkout details." }, { status: 400 });
    }
    const data = body as Record<string, unknown>;
    const name = String(data.name ?? "").trim();
    const phone = normalizeBangladeshPhone(data.phone);
    const address = String(data.address ?? "").trim();
    const note = String(data.note ?? "").trim();
    const items = data.items;
    const method = data.paymentMethod ?? "COD";
    const email = data.email == null ? "" : String(data.email).trim();

    if (!validCustomerName(name)) {
      return NextResponse.json({ error: "Enter a valid name (2–80 characters; letters only, with spaces, apostrophes or hyphens)." }, { status: 400 });
    }
    if (!phone) {
      return NextResponse.json({ error: "Enter a valid Bangladesh mobile number, e.g. 01712345678." }, { status: 400 });
    }
    if (address.length < 10 || address.length > 500 || address.replace(/[\s,.-]/g, "").length < 5) {
      return NextResponse.json({ error: "Enter a complete delivery address (10–500 characters)." }, { status: 400 });
    }
    if (note.length > 500) {
      return NextResponse.json({ error: "The order note must be 500 characters or fewer." }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (!Array.isArray(items) || items.length < 1 || items.length > 30) {
      return NextResponse.json({ error: "Your bag must contain between 1 and 30 items." }, { status: 400 });
    }
    if (items.some(item => !item || typeof item !== "object" ||
      typeof item.productId !== "string" || !item.productId.trim() ||
      !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)) {
      return NextResponse.json({ error: "One or more cart items have invalid product or quantity details." }, { status: 400 });
    }
    const productIds = items.map(item => item.productId);
    if (new Set(productIds).size !== productIds.length) {
      return NextResponse.json({ error: "Duplicate products were found in your bag. Please refresh your cart and try again." }, { status: 400 });
    }
    if (method !== "COD") {
      return NextResponse.json({ error: "Only Cash on Delivery is enabled at this stage." }, { status: 400 });
    }

    const order = await prisma.$transaction(async tx => {
      const products = await tx.product.findMany({ where: { id: { in: productIds }, status: "ACTIVE" } });
      const lines = (items as CheckoutItem[]).map(item => {
        const product = products.find(p => p.id === item.productId);
        if (!product || product.stock < item.quantity) {
          throw new Error("One or more items are unavailable or out of stock.");
        }
        return { product, quantity: item.quantity };
      });
      const subtotal = lines.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0);
      const shippingFee = subtotal >= 3000 ? 0 : 80;
      const customer = await tx.customer.upsert({
        where: { phone },
        update: { name, email: email || undefined },
        create: { name, phone, email: email || null }
      });
      for (const line of lines) {
        const changed = await tx.product.updateMany({
          where: { id: line.product.id, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } }
        });
        if (changed.count !== 1) {
          throw new Error("Stock changed while placing your order. Please try again.");
        }
      }
      const orderNumber = "LH-" + Date.now().toString().slice(-8) + "-" + Math.floor(100 + Math.random() * 900);
      return tx.order.create({
        data: {
          orderNumber, customerId: customer.id, paymentMethod: "COD", paymentStatus: "UNPAID",
          subtotal, shippingFee, total: subtotal + shippingFee, shippingAddress: address, note: note || null,
          items: { create: lines.map(line => ({
            productId: line.product.id, name: line.product.name, unitPrice: line.product.price,
            quantity: line.quantity, lineTotal: Number(line.product.price) * line.quantity
          })) }
        },
        select: { orderNumber: true, total: true, status: true }
      });
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to place order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
