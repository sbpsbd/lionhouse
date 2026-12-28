"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";

type TrackedOrder = {
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: string;
  shippingFee: string;
  total: string;
  createdAt: string;
  updatedAt: string;
  items: { name: string; quantity: number; unitPrice: string; lineTotal: string }[];
};

const stages = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];
const labels: Record<string, string> = {
  PENDING: "Order received",
  CONFIRMED: "Order confirmed",
  PROCESSING: "Preparing your order",
  SHIPPED: "On the way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled"
};

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function track(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to find this order.");
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const currentStage = order ? stages.indexOf(order.status) : -1;

  return <main style={{ minHeight: "100vh", background: "var(--paper, #f7f5f0)", padding: "28px 20px 70px" }}>
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <Link href="/" style={{ color: "inherit", textDecoration: "none", fontSize: 13 }}>← lionhouse.</Link>
      <div style={{ marginTop: 54, maxWidth: 520 }}>
        <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#8b7355" }}>Order support</div>
        <h1 style={{ font: "clamp(38px, 7vw, 56px) Georgia", fontWeight: 400, margin: "12px 0" }}>Track your order</h1>
        <p style={{ color: "#68645e", lineHeight: 1.7, fontSize: 14 }}>Enter the order number from your confirmation and the phone number used at checkout.</p>
        <form onSubmit={track} style={{ background: "white", border: "1px solid #e8e3da", padding: 22, marginTop: 26, display: "grid", gap: 14 }}>
          <label style={{ display: "grid", gap: 7, fontSize: 12 }}>Order number
            <input required value={orderNumber} onChange={e => setOrderNumber(e.target.value)} placeholder="LH-12345678-123" autoComplete="off" style={{ padding: 13, border: "1px solid #ddd6ca", font: "14px Arial" }} />
          </label>
          <label style={{ display: "grid", gap: 7, fontSize: 12 }}>Checkout phone number
            <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="tel" style={{ padding: 13, border: "1px solid #ddd6ca", font: "14px Arial" }} />
          </label>
          <button disabled={loading} type="submit" style={{ padding: 14, background: "#20251f", color: "white", border: 0, cursor: "pointer", opacity: loading ? .6 : 1 }}>{loading ? "Checking…" : "Find my order"}</button>
          {error && <p role="alert" style={{ color: "#a52c2c", fontSize: 13, margin: 0 }}>{error}</p>}
        </form>
      </div>

      {order && <section aria-live="polite" style={{ marginTop: 28, background: "white", border: "1px solid #e8e3da", padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div><div style={{ color: "#81796e", fontSize: 11, textTransform: "uppercase", letterSpacing: 2 }}>Order</div><h2 style={{ font: "25px Georgia", margin: "6px 0" }}>{order.orderNumber}</h2></div>
          <div style={{ textAlign: "right" }}><div style={{ color: "#81796e", fontSize: 11 }}>Current status</div><strong>{labels[order.status] || order.status}</strong></div>
        </div>
        {order.status === "CANCELLED" ? <p style={{ color: "#a52c2c", marginTop: 24 }}>This order has been cancelled. Please contact the store if you need assistance.</p> :
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6, margin: "30px 0" }}>
            {stages.map((stage, index) => <div key={stage}>
              <div style={{ height: 5, background: index <= currentStage ? "#596b51" : "#e8e3da", marginBottom: 9 }} />
              <div style={{ fontSize: 10, lineHeight: 1.4, color: index <= currentStage ? "#303b2c" : "#999187" }}>{labels[stage]}</div>
            </div>)}
          </div>}
        <div style={{ borderTop: "1px solid #eee8df", paddingTop: 16 }}>
          {order.items.map((item, index) => <div key={index} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", fontSize: 13 }}><span>{item.name} × {item.quantity}</span><strong>৳{Number(item.lineTotal).toLocaleString("en-BD")}</strong></div>)}
        </div>
        <div style={{ borderTop: "1px solid #eee8df", marginTop: 10, paddingTop: 12, display: "grid", gap: 8, fontSize: 13 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>৳{Number(order.subtotal).toLocaleString("en-BD")}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>Delivery</span><span>৳{Number(order.shippingFee).toLocaleString("en-BD")}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 700 }}><span>Total</span><span>৳{Number(order.total).toLocaleString("en-BD")}</span></div>
          <div style={{ color: "#716b62", marginTop: 5 }}>Payment: {order.paymentMethod} · {order.paymentStatus}</div>
          <div style={{ color: "#716b62" }}>Last updated: {new Date(order.updatedAt).toLocaleString("en-BD")}</div>
        </div>
      </section>}
    </div>
  </main>;
}
