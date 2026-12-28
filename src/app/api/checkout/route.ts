import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type CheckoutItem = { productId: string; quantity: number };
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const note = String(body.note || "").trim();
    const items = body.items as CheckoutItem[];
    const method = body.paymentMethod || "COD";
    if (name.length < 2 || phone.length < 8 || address.length < 8 || !Array.isArray(items) || items.length < 1 || items.length > 30) {
      return NextResponse.json({ error: "Please provide your name, valid phone, delivery address and at least one item." }, { status: 400 });
    }
    if (method !== "COD") return NextResponse.json({ error: "Only Cash on Delivery is enabled at this stage." }, { status: 400 });
    const order = await prisma.$transaction(async tx => {
      const ids = [...new Set(items.map(i => String(i.productId)))];
      const products = await tx.product.findMany({ where: { id: { in: ids }, status: "ACTIVE" } });
      const lines = items.map(item => {
        const product = products.find(p => p.id === item.productId);
        const quantity = Math.floor(Number(item.quantity));
        if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20 || product.stock < quantity) throw new Error("One or more items are unavailable or out of stock.");
        return { product, quantity };
      });
      const subtotal = lines.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0);
      const shippingFee = subtotal >= 3000 ? 0 : 80;
      const customer = await tx.customer.upsert({
        where: { phone }, update: { name, email: body.email ? String(body.email) : undefined },
        create: { name, phone, email: body.email ? String(body.email) : null }
      });
      for (const line of lines) {
        const changed = await tx.product.updateMany({ where: { id: line.product.id, stock: { gte: line.quantity } }, data: { stock: { decrement: line.quantity } } });
        if (changed.count !== 1) throw new Error("Stock changed while placing your order. Please try again.");
      }
      const orderNumber = "LH-" + Date.now().toString().slice(-8) + "-" + Math.floor(100 + Math.random() * 900);
      return tx.order.create({
        data: {
          orderNumber, customerId: customer.id, paymentMethod: "COD", paymentStatus: "UNPAID",
          subtotal, shippingFee, total: subtotal + shippingFee, shippingAddress: address, note: note || null,
          items: { create: lines.map(line => ({ productId: line.product.id, name: line.product.name, unitPrice: line.product.price, quantity: line.quantity, lineTotal: Number(line.product.price) * line.quantity })) }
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
