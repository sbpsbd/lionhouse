import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderNumber = String(body.orderNumber || "").trim().toUpperCase();
    const phone = String(body.phone || "").trim();

    if (!/^LH-[A-Z0-9-]{6,40}$/.test(orderNumber) || phone.length < 8 || phone.length > 20) {
      return NextResponse.json({ error: "Enter a valid order number and the phone number used at checkout." }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: { orderNumber, customer: { phone } },
      select: {
        orderNumber: true,
        status: true,
        paymentMethod: true,
        paymentStatus: true,
        subtotal: true,
        shippingFee: true,
        total: true,
        createdAt: true,
        updatedAt: true,
        items: { select: { name: true, quantity: true, unitPrice: true, lineTotal: true } }
      }
    });

    if (!order) {
      return NextResponse.json({ error: "No matching order was found. Check the order number and phone number." }, { status: 404 });
    }

    return NextResponse.json({ order }, {
      headers: { "Cache-Control": "no-store, private" }
    });
  } catch {
    return NextResponse.json({ error: "Order tracking is temporarily unavailable." }, { status: 503 });
  }
}
