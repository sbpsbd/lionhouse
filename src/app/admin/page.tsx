import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function AdminHome(){
  let productCount=0,orderCount=0,pendingCount=0,recent:any[]=[];
  let databaseConnected=false;
  try{
    [productCount,orderCount,pendingCount,recent]=await Promise.all([
      prisma.product.count(),prisma.order.count(),prisma.order.count({where:{status:"PENDING"}}),
      prisma.order.findMany({take:6,orderBy:{createdAt:"desc"},include:{customer:true}})
    ]);
    databaseConnected=true;
  }catch{}
  return <main className="adminbody"><header className="adminnav"><span className="brand">lionhouse.</span><Link href="/" style={{color:"white",fontSize:12}}>View storefront ↗</Link></header><div className="admincontent"><div className="eyebrow">Store management</div><h1 style={{font:"42px Georgia",fontWeight:400}}>Good morning.</h1><p style={{color:"var(--muted)",fontSize:13}}>Your store at a glance.</p><div className="stats"><div className="stat"><span className="eyebrow">Products</span><b>{productCount}</b><small>In your catalog</small></div><div className="stat"><span className="eyebrow">Orders</span><b>{orderCount}</b><small>All-time orders</small></div><div className="stat"><span className="eyebrow">Needs attention</span><b>{pendingCount}</b><small>Pending orders</small></div></div><section className="admincard"><div style={{display:"flex",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}><h2>Recent orders</h2><div style={{display:"flex",gap:16,fontSize:12}}><Link href="/admin/orders">Manage orders ↗</Link><Link href="/admin/products">Manage products ↗</Link><Link href="/admin/categories">Categories ↗</Link></div></div>{recent.length===0?<p style={{color:"var(--muted)",fontSize:13}}>No orders yet. New Cash on Delivery orders will appear here.</p>:recent.map(o=><div className="adminrow" key={o.id}><span><b>{o.orderNumber}</b><br/><small>{o.customer.name}</small></span><span>{o.status}</span><b>৳{Number(o.total).toLocaleString("en-BD")}</b></div>)}</section><section className="admincard"><h2>Store setup</h2><div className="adminrow"><span>Product catalog API</span><b>Ready</b></div><div className="adminrow"><span>PostgreSQL connection</span><b>{databaseConnected?"Connected":"Unavailable"}</b></div><div className="adminrow"><span>Cash on Delivery checkout</span><b>Enabled</b></div></section></div></main>
}
