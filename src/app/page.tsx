"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowRight, Search, ShoppingBag, X } from "lucide-react";

type Product = { id:number; name:string; category:string; price:number; image:string; tag?:string };
const products:Product[] = [
  {id:1,name:"Everyday Ceramic Cup",category:"Home & Living",price:690,image:"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&q=85",tag:"Bestseller"},
  {id:2,name:"Linen Market Tote",category:"Accessories",price:1250,image:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900&q=85"},
  {id:3,name:"Botanical Care Set",category:"Wellness",price:980,image:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85",tag:"New"},
  {id:4,name:"Sculpted Table Vase",category:"Home & Living",price:1490,image:"https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=900&q=85"},
  {id:5,name:"Soft Cotton Throw",category:"Home & Living",price:2190,image:"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=85"},
  {id:6,name:"Minimal Desk Journal",category:"Stationery",price:450,image:"https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=900&q=85"}
];
const categories=[{name:"Home & Living",image:"https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700&q=80"},{name:"Accessories",image:"https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&q=80"},{name:"Wellness",image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=700&q=80"},{name:"Stationery",image:"https://images.unsplash.com/photo-1455390582262-044cdead?auto=format&fit=crop&w=700&q=80"}];

export default function Home(){
  const [cart,setCart]=useState<Record<number,number>>({});
  const [cartOpen,setCartOpen]=useState(false);
  const [searchOpen,setSearchOpen]=useState(false);
  const [query,setQuery]=useState("");
  const [active,setActive]=useState("All");
  const [notice,setNotice]=useState("");
  const filtered=useMemo(()=>products.filter(p=>(active==="All"||p.category===active)&&p.name.toLowerCase().includes(query.toLowerCase())),[active,query]);
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  const total=products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
  const add=(id:number)=>{setCart(c=>({...c,[id]:(c[id]||0)+1}));setNotice("Added to your bag");setTimeout(()=>setNotice(""),1800)};
  return <main>
    <div className="topline">COMPLIMENTARY DELIVERY ON ORDERS OVER ৳3,000 · MADE FOR EVERYDAY LIVING</div>
    <header className="wrap nav"><a className="brand" href="#">lion<span>house</span>.</a><nav className="navlinks"><a href="#shop">Shop all</a><a href="#categories">Collections</a><a href="#story">Our story</a></nav><div className="navtools"><button className="iconbtn" onClick={()=>setSearchOpen(v=>!v)} aria-label="Search"><Search size={18}/></button><button className="iconbtn" onClick={()=>setCartOpen(true)}><ShoppingBag size={18}/> Bag ({count})</button></div></header>
    {searchOpen&&<div className="wrap" style={{paddingTop:16}}><input className="searchbox" autoFocus placeholder="Search products..." value={query} onChange={e=>setQuery(e.target.value)}/></div>}
    <section className="wrap hero"><div><div className="eyebrow">A little more considered</div><h1>Good things<br/>for everyday.</h1><p>Thoughtful pieces, useful objects and everyday favourites. Find something you'll love living with.</p><a className="primary" href="#shop">Explore the collection <ArrowRight size={15}/></a></div><div className="heroart"><Image src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1400&q=90" alt="Warm, thoughtfully styled modern living room" fill priority sizes="(max-width:760px) 100vw, 55vw"/><div className="hero-note">THE EVERYDAY EDIT · 2026</div></div></section>
    <section className="wrap" id="categories"><div className="sectionhead"><div><div className="eyebrow">Find your kind of thing</div><h2>Shop by collection</h2></div><a href="#shop">View all collections ↗</a></div><div className="categories">{categories.map(c=><a className="category" href="#shop" key={c.name} onClick={()=>setActive(c.name)}><Image src={c.image} alt={c.name} fill sizes="25vw"/><strong>{c.name}</strong></a>)}</div></section>
    <section className="wrap" id="shop"><div className="sectionhead"><div><div className="eyebrow">The good stuff</div><h2>Customer favourites</h2></div><a href="#shop" onClick={()=>setActive("All")}>Shop everything ↗</a></div><div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:22}}>{["All","Home & Living","Accessories","Wellness","Stationery"].map(c=><button key={c} onClick={()=>setActive(c)} style={{border:"1px solid var(--line)",background:active===c?"#173e31":"transparent",color:active===c?"white":"var(--ink)",padding:"9px 13px",fontSize:11}}>{c}</button>)}</div><div className="products">{filtered.map(p=><article className="product" key={p.id}><div className="productimg"><Image src={p.image} alt={p.name} fill sizes="(max-width:760px) 50vw, 25vw"/>{p.tag&&<span className="tag">{p.tag}</span>}<button className="add" onClick={()=>add(p.id)} aria-label={"Add "+p.name}>+</button></div><h3>{p.name}</h3><div className="productmeta"><span>{p.category}</span><span className="price">৳{p.price.toLocaleString("en-BD")}</span></div></article>)}</div>{filtered.length===0&&<p className="empty">No products match that search yet.</p>}</section>
    <section className="story" id="story"><div className="wrap storyinner"><div><div className="eyebrow">The Lionhouse point of view</div><h2>Less, but better.<br/>Every single day.</h2><p>We believe the things around us should earn their place. Lionhouse brings together considered essentials with lasting usefulness, honest details and a little everyday joy.</p><a className="primary" href="#shop">Discover Lionhouse <ArrowRight size={15}/></a></div><Image src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85" alt="Calm, natural home interior" width={800} height={520}/></div></section>
    <section className="wrap newsletter"><div className="eyebrow">A note from us</div><h2>Good things, occasionally.</h2><p>New arrivals, thoughtful finds and the occasional little surprise.</p><form className="newsletterform" onSubmit={e=>{e.preventDefault();setNotice("Thanks for joining the Lionhouse list!")}}><input type="email" placeholder="Your email address" required/><button>COUNT ME IN</button></form></section>
    <footer className="footer"><div className="wrap footerinner"><div><div className="brand">lionhouse.</div><p>Thoughtful finds for everyday living.</p></div><div style={{fontSize:12,display:"flex",gap:20}}><a href="#shop">Shop</a><a href="#story">About</a><a href="mailto:hello@lionhouse.store">Contact</a></div><p>© 2026 Lionhouse. All rights reserved.</p></div></footer>
    {notice&&<div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",background:"#173e31",color:"white",padding:"13px 20px",zIndex:30,fontSize:13}}>{notice}</div>}
    {cartOpen&&<div className="cartpanel" onClick={()=>setCartOpen(false)}><aside className="cartbox" onClick={e=>e.stopPropagation()}><div className="carthead"><strong style={{font:"26px Georgia"}}>Your bag ({count})</strong><button className="iconbtn" onClick={()=>setCartOpen(false)}><X/></button></div>{count===0?<div className="empty">Your bag is waiting for something good.</div>:products.filter(p=>cart[p.id]).map(p=><div className="cartline" key={p.id}><div><strong>{p.name}</strong><div style={{color:"var(--muted)",marginTop:6}}>৳{p.price.toLocaleString("en-BD")} × {cart[p.id]}</div><div style={{display:"flex",gap:12,marginTop:9}}><button onClick={()=>setCart(c=>({...c,[p.id]:Math.max(0,c[p.id]-1)}))}>−</button><button onClick={()=>add(p.id)}>+</button><button onClick={()=>setCart(c=>({...c,[p.id]:0}))}>Remove</button></div></div><b>৳{(p.price*cart[p.id]).toLocaleString("en-BD")}</b></div>)}{count>0&&<><div className="carttotal"><span>Subtotal</span><span>৳{total.toLocaleString("en-BD")}</span></div><p style={{fontSize:11,color:"var(--muted)"}}>Shipping is calculated at checkout.</p><button className="primary" style={{width:"100%",justifyContent:"center"}} onClick={()=>setNotice("Checkout API will be connected in the next build.")}>Continue to checkout <ArrowRight size={15}/></button></>}</aside></div>}
  </main>;
}
