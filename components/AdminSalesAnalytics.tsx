"use client";
import {useEffect,useMemo,useState} from "react";
import type {Order,OrderStatus,Product} from "@/lib/types";
import {weightLabel} from "@/lib/pricing";
import "./sales-admin.css";

type Count={name:string;count:number};
type Period=7|30|90|0;
type SortKey="revenue"|"soldPacks"|"views"|"conversion"|"requestedPacks";

/** Yalnızca işletmenin onayladığı ve sonraki aşamalardaki siparişler satış sayılır. */
const SOLD:OrderStatus[]=["onaylandi","hazirlaniyor","kargoda","tamamlandi"];
/** Müşteri formu doldurup WhatsApp mesajını göndermediyse talep bu süreden sonra "eski" sayılır. */
const STALE_HOURS=48;
const LOW_STOCK=5;

const tl=(v:number)=>new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:0}).format(v);
const tl2=(v:number)=>new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:2}).format(v);
const num=(v:number,d=1)=>v.toLocaleString("tr-TR",{maximumFractionDigits:d});
const pct=(v:number)=>"%"+num(v*100,1);
const phoneKey=(p:string)=>p.replace(/\D/g,"").slice(-10);
const istanbulDay=(iso:string)=>new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Europe/Istanbul"}).format(new Date(iso));
const lineAmount=(it:Order["items"][number])=>it.subtotal??(it.unitPrice===null?0:it.unitPrice*it.qty);

function downloadCSV(rows:string[][],file:string){
 const csv="﻿"+rows.map(row=>row.map(v=>'"'+v.replace(/"/g,'""')+'"').join(";")).join("\r\n");
 const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download=file;a.click();URL.revokeObjectURL(url);
}

type ProductRow={
 id:string;name:string;slug:string;category:string;active:boolean;stock:number;
 views:number;adds:number;requestedPacks:number;soldPacks:number;soldKg:number;revenue:number;soldOrders:number;
};

function Bars({items,format}:{items:{name:string;value:number;note?:string}[];format:(v:number)=>string}){
 if(!items.length)return <p className="sa-empty">Bu dönemde veri yok.</p>;
 const max=Math.max(...items.map(i=>i.value),1);
 return <div className="sa-bars">{items.map(i=><div className="sa-bar" key={i.name}><span>{i.name}{i.note&&<small>{i.note}</small>}</span><div className="sa-track"><i style={{width:Math.max(3,100*i.value/max)+"%"}}/></div><strong>{format(i.value)}</strong></div>)}</div>;
}

export default function AdminSalesAnalytics({orders,products,onOrdersChanged,onEditProduct}:{orders:Order[];products:Product[];onOrdersChanged:()=>Promise<void>|void;onEditProduct?:(p:Product)=>void}){
 const [period,setPeriod]=useState<Period>(30);
 const [visits,setVisits]=useState<{views:Count[];adds:Count[]}|null>(null);
 const [visitNote,setVisitNote]=useState("");
 const [sort,setSort]=useState<SortKey>("revenue");
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");

 useEffect(()=>{
  let stop=false;setVisitNote("");
  fetch("/api/admin/analytics?days="+(period||90),{credentials:"same-origin",cache:"no-store"})
   .then(async r=>{if(!r.ok)throw Error();const d=await r.json();if(!stop)setVisits({views:d.report?.productViewsAll||d.report?.products||[],adds:d.report?.cartAddsAll||[]});})
   .catch(()=>{if(!stop){setVisits(null);setVisitNote("Ziyaretçi verileri alınamadı. Görüntülenme ve sepete ekleme sütunları boş gösterilir.");}});
  return()=>{stop=true};
 },[period]);

 const stats=useMemo(()=>{
  const from=period?Date.now()-period*86400000:0;
  const list=orders.filter(o=>{const t=Date.parse(o.createdAt);return Number.isFinite(t)&&t>=from});
  const sold=list.filter(o=>SOLD.includes(o.status));
  const cancelled=list.filter(o=>o.status==="iptal");
  const requested=list.filter(o=>o.status!=="iptal");
  const revenue=sold.reduce((n,o)=>n+(o.total||0),0);
  const productIndex=new Map(products.map(p=>[p.id,p]));
  const slugIndex=new Map(products.map(p=>[p.slug,p.id]));
  const rows=new Map<string,ProductRow>();
  const row=(id:string,name:string)=>{
   let r=rows.get(id);
   if(!r){const p=productIndex.get(id);r={id,name:p?.name||name,slug:p?.slug||"",category:p?.category||"Diğer",active:p?.active??false,stock:p?.stock??0,views:0,adds:0,requestedPacks:0,soldPacks:0,soldKg:0,revenue:0,soldOrders:0};rows.set(id,r)}
   return r;
  };
  for(const p of products)row(p.id,p.name);
  const weights=new Map<string,{packs:number;revenue:number}>();
  const categories=new Map<string,{packs:number;revenue:number;kg:number}>();
  let soldKg=0,soldPacks=0;
  for(const o of requested)for(const it of o.items)row(it.productId,it.name).requestedPacks+=it.qty;
  for(const o of sold){
   const seen=new Set<string>();
   for(const it of o.items){
    const r=row(it.productId,it.name),amount=lineAmount(it),kg=Number(it.weight)*it.qty/1000;
    r.soldPacks+=it.qty;r.soldKg+=kg;r.revenue+=amount;if(!seen.has(r.id)){r.soldOrders++;seen.add(r.id)}
    soldKg+=kg;soldPacks+=it.qty;
    const w=weights.get(it.weight)||{packs:0,revenue:0};w.packs+=it.qty;w.revenue+=amount;weights.set(it.weight,w);
    const c=categories.get(r.category)||{packs:0,revenue:0,kg:0};c.packs+=it.qty;c.revenue+=amount;c.kg+=kg;categories.set(r.category,c);
   }
  }
  for(const v of visits?.views||[]){const id=slugIndex.get(v.name);if(id)row(id,"").views+=v.count}
  for(const v of visits?.adds||[]){const id=slugIndex.get(v.name);if(id)row(id,"").adds+=v.count}
  const all=[...rows.values()].filter(r=>r.active||r.requestedPacks>0||r.soldPacks>0||r.views>0);
  const viewList=all.map(r=>r.views).filter(v=>v>0).sort((a,b)=>a-b);
  const medianViews=viewList.length?viewList[Math.floor(viewList.length/2)]:0;
  const lookedNotBought=all.filter(r=>r.views>=Math.max(5,medianViews)&&r.soldPacks===0).sort((a,b)=>b.views-a.views);
  const neverSold=all.filter(r=>r.active&&r.soldPacks===0);
  // Günlük ciro (İstanbul saatine göre)
  const dayCount=period||30;
  const daily=new Map<string,number>();
  for(let i=dayCount-1;i>=0;i--)daily.set(istanbulDay(new Date(Date.now()-i*86400000).toISOString()),0);
  for(const o of sold){const d=istanbulDay(o.createdAt);if(daily.has(d))daily.set(d,(daily.get(d)||0)+(o.total||0))}
  // Kupon, kampanya ve kargo
  const discounted=sold.filter(o=>(o.packageDiscount||0)+(o.campaignDiscount||0)+(o.basketDiscount||0)>0);
  const couponOrders=sold.filter(o=>o.couponCode);
  const couponCodes=new Map<string,{orders:number;revenue:number}>();
  for(const o of couponOrders){const c=couponCodes.get(o.couponCode!)||{orders:0,revenue:0};c.orders++;c.revenue+=o.total||0;couponCodes.set(o.couponCode!,c)}
  const discountTotal={package:sold.reduce((n,o)=>n+(o.packageDiscount||0),0),campaign:sold.reduce((n,o)=>n+(o.campaignDiscount||0),0),basket:sold.reduce((n,o)=>n+(o.basketDiscount||0),0)};
  const freeShipping=sold.filter(o=>o.freeShipping).length;
  // Müşteriler (telefon numarasına göre, tüm zamanlar içinde dönem siparişleri)
  const customers=new Map<string,{name:string;phone:string;orders:number;revenue:number;last:string}>();
  for(const o of sold){
   const key=phoneKey(o.phone);if(!key)continue;
   const c=customers.get(key)||{name:o.name,phone:o.phone,orders:0,revenue:0,last:o.createdAt};
   c.orders++;c.revenue+=o.total||0;if(o.createdAt>c.last){c.last=o.createdAt;c.name=o.name}
   customers.set(key,c);
  }
  const customerList=[...customers.values()].sort((a,b)=>b.orders-a.orders||b.revenue-a.revenue);
  const repeat=customerList.filter(c=>c.orders>=2);
  return {list,sold,cancelled,requested,revenue,soldKg,soldPacks,rows:all,lookedNotBought,neverSold,
   weights:["250","500","1000","5000"].map(w=>({name:weightLabel(w),value:weights.get(w)?.packs||0,note:tl(weights.get(w)?.revenue||0)})),
   categories:[...categories].sort((a,b)=>b[1].revenue-a[1].revenue).map(([name,c])=>({name,value:c.revenue,note:num(c.kg)+" kg · "+c.packs+" paket"})),
   daily:[...daily].map(([day,value])=>({day,value})),
   discounted,couponOrders,couponCodes:[...couponCodes].sort((a,b)=>b[1].orders-a[1].orders),discountTotal,freeShipping,
   customers:customerList,repeat};
 },[orders,products,period,visits]);

 const sortedRows=useMemo(()=>{
  const conv=(r:ProductRow)=>r.views>0?r.soldPacks/r.views:-1;
  return [...stats.rows].sort((a,b)=>sort==="conversion"?conv(b)-conv(a):sort==="views"?b.views-a.views:sort==="soldPacks"?b.soldPacks-a.soldPacks:sort==="requestedPacks"?b.requestedPacks-a.requestedPacks:b.revenue-a.revenue||b.views-a.views);
 },[stats.rows,sort]);

 const stale=useMemo(()=>orders.filter(o=>o.status==="whatsapp_bekleniyor"&&Date.now()-Date.parse(o.createdAt)>STALE_HOURS*3600000).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)),[orders]);

 async function cancelOrders(list:Order[]){
  if(!list.length)return;
  if(!confirm(list.length===1?`${list[0].id} numaralı talep iptal edilsin ve ayrılan stok geri eklensin mi?`:`${list.length} eski talep iptal edilsin ve ayrılan stoklar geri eklensin mi?`))return;
  setBusy(true);setMessage("");
  let ok=0;
  for(const o of list){
   try{const r=await fetch("/api/orders/"+encodeURIComponent(o.id),{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:"iptal"})});if(r.ok)ok++}catch{}
  }
  setMessage(ok===list.length?`${ok} talep iptal edildi, stoklar geri eklendi.`:`${ok}/${list.length} talep iptal edilebildi. Kalanları tekrar deneyin.`);
  await onOrdersChanged();
  setBusy(false);
 }

 function exportCSV(){
  const label=period?`son-${period}-gun`:"tum-zamanlar";
  downloadCSV([["Ürün","Kategori","Durum","Stok","Görüntülenme","Sepete ekleme","Talep edilen paket","Satılan paket","Satılan kg","Ürün cirosu (TL)","Dönüşüm (satış/görüntülenme)"],
   ...sortedRows.map(r=>[r.name,r.category,r.active?"Aktif":"Pasif",String(r.stock),String(r.views),String(r.adds),String(r.requestedPacks),String(r.soldPacks),num(r.soldKg,2),r.revenue.toFixed(2).replace(".",","),r.views?pct(r.soldPacks/r.views):"—"])],
   `benli-satis-raporu-${label}.csv`);
 }

 const avgBasket=stats.sold.length?stats.revenue/stats.sold.length:0;
 const closeRate=stats.list.length?stats.sold.length/stats.list.length:0;
 const maxDaily=Math.max(...stats.daily.map(d=>d.value),1);
 const productById=(id:string)=>products.find(p=>p.id===id);

 return <div className="sa-panel">
  <div className="sa-header">
   <div><span>SİPARİŞ VERİLERİNDEN</span><h2>Satış analizi</h2><p>Satış sayılan durumlar: <b>Onaylandı, Hazırlanıyor, Kargoda, Tamamlandı</b>. WhatsApp bekleyen ve iptal edilen talepler satışa dahil edilmez.</p></div>
   <div className="sa-controls">
    <div className="sa-period">{([7,30,90,0] as Period[]).map(p=><button type="button" key={p} className={period===p?"active":""} onClick={()=>setPeriod(p)}>{p?p+" gün":"Tümü"}</button>)}</div>
    <button type="button" className="sa-export" onClick={exportCSV}>Excel (CSV) indir</button>
   </div>
  </div>
  {message&&<div className="sa-note ok">{message}</div>}
  {visitNote&&<div className="sa-note">{visitNote}</div>}

  <div className="sa-kpis">
   <div><small>Satış cirosu</small><strong>{tl(stats.revenue)}</strong><span>Kargo dahil, indirimler düşülmüş</span></div>
   <div><small>Satış adedi</small><strong>{stats.sold.length}</strong><span>{stats.list.length} talepten · {pct(closeRate)} kapanış</span></div>
   <div><small>Ortalama sepet</small><strong>{tl(avgBasket)}</strong><span>Satış başına</span></div>
   <div><small>Satılan miktar</small><strong>{num(stats.soldKg)} kg</strong><span>{stats.soldPacks} paket</span></div>
   <div><small>İptal</small><strong>{stats.cancelled.length}</strong><span>{stats.list.length?pct(stats.cancelled.length/stats.list.length):"%0"} iptal oranı</span></div>
   <div><small>Tekrar alan müşteri</small><strong>{stats.repeat.length}</strong><span>{stats.customers.length} farklı müşteriden</span></div>
  </div>

  {stale.length>0&&<section className="sa-card sa-alert">
   <div className="sa-card-head"><div><h3>Yarım kalan talepler ({stale.length})</h3><p>{STALE_HOURS} saatten uzun süredir “WhatsApp bekleniyor” durumunda. Bu taleplerin ürünleri stoktan düşülmüş durumda. Müşteriye ulaşamadıysanız iptal edip stoğu geri ekleyin.</p></div>
    <button type="button" disabled={busy} onClick={()=>void cancelOrders(stale)}>{busy?"İşleniyor...":"Tümünü iptal et"}</button></div>
   <div className="sa-scroll"><table><thead><tr><th>Talep</th><th>Tarih</th><th>Müşteri</th><th>Tutar</th><th/></tr></thead><tbody>
    {stale.slice(0,30).map(o=><tr key={o.id}><td><code>{o.id}</code></td><td>{new Date(o.createdAt).toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</td><td>{o.name}<small>{o.phone}</small></td><td>{o.total===null?"—":tl2(o.total)}</td>
     <td className="sa-actions"><a href={"https://wa.me/90"+phoneKey(o.phone)+"?text="+encodeURIComponent(`Merhaba ${o.name}, Benli Kuruyemiş'ten yazıyoruz. ${o.id} numaralı sipariş talebiniz için dönüşünüzü bekliyoruz. Siparişinizi onaylamak ister misiniz?`)} target="_blank" rel="noreferrer">Hatırlat</a><button type="button" disabled={busy} onClick={()=>void cancelOrders([o])}>İptal et</button></td></tr>)}
   </tbody></table></div>
  </section>}

  <section className="sa-card">
   <div className="sa-card-head"><div><h3>Ürün performansı</h3><p>Görüntülenme ve sepete ekleme sayıları yalnızca çerez iznini kabul eden ziyaretçilerden gelir; gerçek sayılar daha yüksektir. Satış sütunları tüm siparişlerden hesaplanır.</p></div>
    <label className="sa-sort">Sırala<select value={sort} onChange={e=>setSort(e.target.value as SortKey)}><option value="revenue">Ciroya göre</option><option value="soldPacks">Satılan pakete göre</option><option value="requestedPacks">Talebe göre</option><option value="views">Görüntülenmeye göre</option><option value="conversion">Dönüşüme göre</option></select></label></div>
   <div className="sa-scroll"><table className="sa-products"><thead><tr><th>Ürün</th><th>Görüntülenme</th><th>Sepete ekleme</th><th>Talep (paket)</th><th>Satılan</th><th>Ciro</th><th>Dönüşüm</th><th>Stok</th></tr></thead><tbody>
    {sortedRows.map((r,i)=>{const p=productById(r.id);return <tr key={r.id} className={!r.active?"muted":""}>
     <td><b>{i+1}.</b> {p&&onEditProduct?<button type="button" className="sa-link" onClick={()=>onEditProduct(p)}>{r.name}</button>:r.name}<small>{r.category}{!r.active?" · pasif":""}</small></td>
     <td>{r.views||"—"}</td><td>{r.adds||"—"}</td><td>{r.requestedPacks||"—"}</td>
     <td>{r.soldPacks?<>{r.soldPacks} paket<small>{num(r.soldKg)} kg</small></>:"—"}</td>
     <td>{r.revenue?tl(r.revenue):"—"}</td>
     <td>{r.views?pct(r.soldPacks/r.views):"—"}</td>
     <td className={r.stock<=0?"sa-out":r.stock<=LOW_STOCK?"sa-low":""}>{r.stock}</td></tr>})}
   </tbody></table></div>
   <p className="sa-foot">Ürün cirosu sepet/kupon indirimi ve kargo öncesi ürün tutarıdır; bu yüzden toplamı satış cirosundan farklı olabilir.</p>
  </section>

  <div className="sa-grid">
   <section className="sa-card"><h3>Çok bakılıp satılmayanlar</h3><p className="sa-sub">Görüntülenmesi yüksek ama bu dönemde hiç satılmamış ürünler. Fiyat, fotoğraf veya açıklama kontrol edilebilir.</p>
    {stats.lookedNotBought.length?<ul className="sa-list">{stats.lookedNotBought.slice(0,8).map(r=><li key={r.id}><span>{r.name}</span><b>{r.views} görüntülenme · {r.adds} sepete ekleme</b></li>)}</ul>:<p className="sa-empty">{visits?"Bu durumda ürün yok.":"Ziyaretçi verisi olmadan hesaplanamıyor."}</p>}</section>
   <section className="sa-card"><h3>Hiç satılmayan aktif ürünler ({stats.neverSold.length})</h3><p className="sa-sub">Seçili dönemde tek paket bile satılmamış ürünler.</p>
    {stats.neverSold.length?<ul className="sa-list">{stats.neverSold.slice(0,10).map(r=><li key={r.id}><span>{r.name}</span><b>{r.requestedPacks?r.requestedPacks+" paket talep var":"talep yok"}</b></li>)}</ul>:<p className="sa-empty">Tüm aktif ürünler en az bir kez satılmış.</p>}
    {stats.neverSold.length>10&&<p className="sa-foot">+{stats.neverSold.length-10} ürün daha. Tam liste için CSV indirin.</p>}</section>
  </div>

  <section className="sa-card"><h3>Günlük satış cirosu</h3>
   <div className="sa-chart">{stats.daily.map(d=><div key={d.day} title={d.day+" · "+tl2(d.value)}><i style={{height:(d.value?Math.max(4,100*d.value/maxDaily):0)+"%"}}/><small>{d.day.slice(8)}</small></div>)}</div>
   <p className="sa-foot">{period?`Son ${period} gün`:"Son 30 gün"} · İstanbul saatine göre</p></section>

  <div className="sa-grid">
   <section className="sa-card"><h3>Gramaj tercihleri</h3><p className="sa-sub">Satılan paket sayısı ve ürün tutarı</p><Bars items={stats.weights} format={v=>v+" paket"}/></section>
   <section className="sa-card"><h3>Kategoriye göre satış</h3><p className="sa-sub">Ürün tutarı</p><Bars items={stats.categories} format={tl}/></section>
  </div>

  <div className="sa-grid">
   <section className="sa-card"><h3>Kupon, kampanya ve kargo</h3>
    <ul className="sa-list">
     <li><span>İndirimli satışlar</span><b>{stats.discounted.length} / {stats.sold.length}</b></li>
     <li><span>5 kg paket indirimi</span><b>{tl2(stats.discountTotal.package)}</b></li>
     <li><span>Aylık kampanya indirimi</span><b>{tl2(stats.discountTotal.campaign)}</b></li>
     <li><span>Sepet / kupon indirimi</span><b>{tl2(stats.discountTotal.basket)}</b></li>
     <li><span>Ücretsiz kargolu satışlar</span><b>{stats.freeShipping} ({stats.sold.length?pct(stats.freeShipping/stats.sold.length):"%0"})</b></li>
     {stats.couponCodes.map(([code,c])=><li key={code}><span>Kupon <code>{code}</code></span><b>{c.orders} satış · {tl(c.revenue)}</b></li>)}
    </ul></section>
   <section className="sa-card"><h3>En sadık müşteriler</h3><p className="sa-sub">Telefon numarasına göre gruplanır.</p>
    {stats.customers.length?<ul className="sa-list">{stats.customers.slice(0,8).map(c=><li key={c.phone}><span>{c.name}<small>{c.phone}</small></span><b>{c.orders} sipariş · {tl(c.revenue)}</b></li>)}</ul>:<p className="sa-empty">Bu dönemde satış yok.</p>}</section>
  </div>
 </div>;
}

/** Genel bakış ekranı için azalan / tükenen stok uyarısı. */
export function AdminStockAlerts({products,onEditProduct}:{products:Product[];onEditProduct?:(p:Product)=>void}){
 const active=products.filter(p=>p.active);
 const out=active.filter(p=>p.stock<=0);
 const low=active.filter(p=>p.stock>0&&p.stock<=LOW_STOCK).sort((a,b)=>a.stock-b.stock);
 if(!out.length&&!low.length)return null;
 return <section className="sa-card sa-stock">
  <div className="sa-card-head"><div><h3>Stok uyarıları</h3><p>{out.length} ürün tükendi, {low.length} ürünün stoğu {LOW_STOCK} paket veya altında.</p></div></div>
  <div className="sa-stock-list">
   {out.map(p=><button type="button" key={p.id} className="out" onClick={()=>onEditProduct?.(p)}><span>{p.name}</span><b>Tükendi</b></button>)}
   {low.map(p=><button type="button" key={p.id} onClick={()=>onEditProduct?.(p)}><span>{p.name}</span><b>{p.stock} paket</b></button>)}
  </div>
 </section>;
}
