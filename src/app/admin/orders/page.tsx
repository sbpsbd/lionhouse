"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type Order={id:string;orderNumber:string;status:string;total:string;createdAt:string;customer:{name:string;phone:string};items:{name:string;quantity:number}[]};
const statuses=["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED","CANCELLED"];
export default function OrdersAdmin(){
 const [orders,setOrders]=useState<Order[]>([]);const [error,setError]=useState("");
 async function load(){const r=await fetch("/api/admin/orders");const d=await r.json();if(r.ok)setOrders(d.orders);else setError(d.error||"Unable to load orders")}
 useEffect(()=>{load()},[]);
 async function update(orderId:string,status:string){const r=await fetch("/api/admin/orders",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId,status})});const d=await r.json();if(!r.ok)setError(d.error||"Update failed");else load()}
 return <main className="adminbody"><header className="adminnav"><span className="brand">lionhouse.</span><Link href="/admin" style={{color:"white",fontSize:12}}>← Dashboard</Link></header><div className="admincontent"><div className="eyebrow">Store operations</div><h1 style={{font:"42px Georgia",fontWeight:400}}>Orders</h1>{error&&<p style={{color:"#a52c2c"}}>{error}</p>}<div className="admincard">{orders.length===0?<p style={{color:"var(--muted)",fontSize:13}}>No orders yet.</p>:orders.map(o=><div key={o.id} style={{padding:"18px 0",borderBottom:"1px solid var(--line)"}}><div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><div><b>{o.orderNumber}</b><p style={{fontSize:12,color:"var(--muted)",margin:"6px 0"}}>{o.customer.name} · {o.customer.phone}</p><p style={{fontSize:12}}>{o.items.map(i=>i.name+" × "+i.quantity).join(", ")}</p></div><div style={{textAlign:"right"}}><b>৳{Number(o.total).toLocaleString("en-BD")}</b><p style={{fontSize:11,color:"var(--muted)"}}>{new Date(o.createdAt).toLocaleString()}</p><select value={o.status} onChange={e=>update(o.id,e.target.value)} style={{padding:8,border:"1px solid var(--line)",fontSize:11}}>{statuses.map(s=><option key={s}>{s}</option>)}</select></div></div></div>)}</div></div></main>
}
