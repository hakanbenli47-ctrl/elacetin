"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import PaymentInfoBox from "@/components/PaymentInfoBox";
import type {PaymentInfo} from "@/lib/business";
import "./login.css";
import "./account.css";

type User={name:string;email:string};
type MyOrder={id:string;createdAt:string;status:string;items:{name:string;weight:string;qty:number;subtotal:number|null;slug:string}[];total:number|null;shippingFee:number|null;freeShipping:boolean;discount:number;carrier:string;trackingNo:string};

const money=(v:number)=>new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:2}).format(v);
const weightLabel=(w:string)=>w==="5000"?"5 kg":w==="1000"?"1 kg":w+" g";
const statusText:Record<string,{label:string;note:string}>={
 whatsapp_bekleniyor:{label:"WhatsApp mesajınız bekleniyor",note:"Siparişinizin onaylanması için WhatsApp mesajını gönderin."},
 yeni:{label:"Alındı",note:"Siparişiniz bize ulaştı, kısa süre içinde onaylanacak."},
 onaylandi:{label:"Onaylandı",note:"Siparişiniz onaylandı."},
 hazirlaniyor:{label:"Hazırlanıyor",note:"Siparişiniz paketleniyor."},
 kargoda:{label:"Yolda",note:"Siparişiniz teslimat için yola çıktı."},
 tamamlandi:{label:"Teslim edildi",note:"Afiyet olsun!"},
};
const steps=["yeni","onaylandi","hazirlaniyor","kargoda","tamamlandi"];
const errorText:Record<string,string>={
 kurulum:"Google ile giriş şu anda kullanılamıyor. Lütfen siparişiniz için WhatsApp hattımızdan bize yazın.",
 oturum:"Giriş yarıda kaldı: oturum süresi doldu veya tarayıcınız çerezleri engelledi. Lütfen tekrar deneyin. Sorun sürerse farklı bir tarayıcı deneyin.",
 dogrulama:"Güvenlik doğrulaması tamamlanamadı. Lütfen tekrar deneyin.",
 iptal:"Google girişini iptal ettiniz. Sipariş verebilmek için tekrar deneyebilirsiniz.",
 google:"Google girişinde bir sorun oluştu. Lütfen tekrar deneyin; sorun sürerse WhatsApp hattımızdan bize yazın.",
 kimlik:"Google hesabınız doğrulanamadı. E-posta adresi doğrulanmış bir Google hesabıyla tekrar deneyin.",
};
function safeNext(v:string|null){return v&&v.startsWith("/")&&!v.startsWith("//")&&!v.startsWith("/api/")?v.slice(0,200):"/"}
function GoogleIcon(){return <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.28 5.48-4.82 7.18l7.73 6C44.36 38.02 46.98 31.86 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.11 0 24s.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>}

function OrderCard({o,payment}:{o:MyOrder;payment:PaymentInfo|null}){
 const s=statusText[o.status]||{label:o.status,note:""};
 const step=steps.indexOf(o.status==="whatsapp_bekleniyor"?"yeni":o.status);
 const awaitingPayment=["whatsapp_bekleniyor","yeni","onaylandi"].includes(o.status);
 return <article className={"ac-order "+(o.status==="tamamlandi"?"done":"")}>
  <header><div><span>SİPARİŞ NO</span><strong>{o.id}</strong></div><div><span>TARİH</span><strong>{new Date(o.createdAt).toLocaleDateString("tr-TR",{day:"2-digit",month:"long",year:"numeric"})}</strong></div><div><span>TUTAR</span><strong>{o.total===null?"—":money(o.total)}</strong></div><em className={"ac-status s-"+o.status}>{s.label}</em></header>
  {o.status!=="tamamlandi"&&<div className="ac-steps" aria-label={"Sipariş durumu: "+s.label}>{["Alındı","Onaylandı","Hazırlanıyor","Yolda","Teslim"].map((label,i)=><span key={label} className={i<=step?"on":""}>{label}</span>)}</div>}
  {s.note&&<p className="ac-note">{s.note}</p>}
  <ul className="ac-items">{o.items.map((it,i)=><li key={i}>{it.slug?<Link href={"/urun/"+it.slug}>{it.name}</Link>:<b>{it.name}</b>}<span>{weightLabel(it.weight)} × {it.qty}</span><strong>{it.subtotal===null?"—":money(it.subtotal)}</strong></li>)}</ul>
  <footer>
   <span>{o.discount>0&&<>İndirim: −{money(o.discount)} · </>}Kargo: {o.freeShipping?"Ücretsiz":o.shippingFee===null?"—":money(o.shippingFee)}</span>
   {o.trackingNo&&<span>Takip: <b>{o.carrier?o.carrier+" · ":""}{o.trackingNo}</b></span>}
   {o.status==="whatsapp_bekleniyor"&&<a className="ac-wa" href={"https://wa.me/905515550302?text="+encodeURIComponent(`Merhaba, ${o.id} numaralı sipariş talebim için yazıyorum.`)} target="_blank" rel="noreferrer">WhatsApp mesajını gönder ↗</a>}
  </footer>
  {awaitingPayment&&payment&&payment.iban&&<PaymentInfoBox info={payment} orderId={o.id} compact/>}
 </article>;
}

export default function Login(){
 const [user,setUser]=useState<User|null>(null);
 const [configured,setConfigured]=useState(false);
 const [loaded,setLoaded]=useState(false);
 const [err,setErr]=useState<{code:string;detail:string}|null>(null);
 const [next,setNext]=useState("/");
 const [orders,setOrders]=useState<MyOrder[]|null>(null);
 const [payment,setPayment]=useState<PaymentInfo|null>(null);
 const [ordersError,setOrdersError]=useState("");
 const [tab,setTab]=useState<"aktif"|"tamamlanan">("aktif");
 useEffect(()=>{
  const q=new URLSearchParams(window.location.search);
  const code=q.get("error");if(code)setErr({code,detail:q.get("detay")||""});
  setNext(safeNext(q.get("next")));
  fetch("/api/google/session",{cache:"no-store"}).then(r=>r.json()).then(d=>{setUser(d.user);setConfigured(Boolean(d.configured))}).catch(()=>{}).finally(()=>setLoaded(true));
 },[]);
 useEffect(()=>{
  if(!user)return;
  fetch("/api/hesabim/siparisler",{cache:"no-store",credentials:"same-origin"}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||"Siparişler yüklenemedi.");setOrders(d.orders||[]);setPayment(d.payment||null)})
   .catch(e=>{setOrders([]);setOrdersError(e instanceof Error?e.message:"Siparişler yüklenemedi.")});
 },[user]);
 const active=useMemo(()=>(orders||[]).filter(o=>o.status!=="tamamlandi"),[orders]);
 const done=useMemo(()=>(orders||[]).filter(o=>o.status==="tamamlandi"),[orders]);
 useEffect(()=>{if(orders&&!active.length&&done.length)setTab("tamamlanan")},[orders,active.length,done.length]);
 async function logout(){await fetch("/api/google/logout",{method:"POST"});setUser(null);setOrders(null)}

 if(user)return <main className="ac-page">
  <header className="ac-top"><Link href="/" className="ac-brand">✦ BENLİ <small>KURUYEMİŞ</small></Link><Link href="/" className="ac-back">← Mağazaya dön</Link></header>
  <section className="ac-wrap">
   <div className="ac-hello"><div><span>HESABIM</span><h1>Merhaba, {user.name.split(" ")[0]}</h1><p>{user.email}</p></div><div className="ac-hello-actions"><Link href="/#urunler" className="ac-primary">Alışverişe devam et</Link><button type="button" onClick={()=>void logout()}>Oturumu kapat</button></div></div>
   <div className="ac-tabs" role="tablist">
    <button type="button" role="tab" aria-selected={tab==="aktif"} className={tab==="aktif"?"active":""} onClick={()=>setTab("aktif")}>Siparişlerim <b>{active.length}</b></button>
    <button type="button" role="tab" aria-selected={tab==="tamamlanan"} className={tab==="tamamlanan"?"active":""} onClick={()=>setTab("tamamlanan")}>Tamamlanan siparişler <b>{done.length}</b></button>
   </div>
   {orders===null?<p className="ac-empty">Siparişleriniz yükleniyor...</p>
   :ordersError?<p className="ac-empty">{ordersError}</p>
   :(tab==="aktif"?active:done).length===0?<div className="ac-empty">{tab==="aktif"?<>Devam eden siparişiniz yok.<br/><Link href="/#urunler">Ürünlere göz atın →</Link></>:"Henüz tamamlanan siparişiniz yok."}</div>
   :<div className="ac-list">{(tab==="aktif"?active:done).map(o=><OrderCard key={o.id} o={o} payment={payment}/>)}</div>}
   <p className="ac-foot">Burada yalnızca bu Google hesabıyla verdiğiniz siparişler görünür. İptal edilen siparişler listelenmez. Sorularınız için <a href="https://wa.me/905515550302" target="_blank" rel="noreferrer">WhatsApp hattımıza</a> yazabilirsiniz.</p>
  </section>
 </main>;

 return <main className="login-page"><div className="login-layout"><div className="login-poster"><Link href="/" className="login-brand">✦ BENLİ <small>KURUYEMİŞ</small></Link><div><span>BENLİ DÜNYASINA HOŞ GELDİNİZ</span><h1>Lezzete<br/><em>bir adım daha</em><br/>yaklaşın.</h1><p>Kuruyemiş keyfi artık daha yakın.</p></div></div><div className="login-main"><Link href="/" className="login-back">← Mağazaya dön</Link><div className="login-content"><div className="login-symbol">B</div><span>MÜŞTERİ GİRİŞİ</span><h2>Hoş geldiniz.</h2><p>Sipariş vermek ve siparişlerinizi takip etmek için Google hesabınızla giriş yapın.</p>
  <a className={`google-button ${loaded&&!configured?"disabled":""}`} href={"/api/google/start?next="+encodeURIComponent(next)} onClick={e=>{if(loaded&&!configured)e.preventDefault()}}><GoogleIcon/> Google ile giriş yap</a>
  {!loaded&&<p>Yükleniyor...</p>}
  {loaded&&!configured&&<div className="login-warning">{errorText.kurulum}</div>}
  {err&&<div className="login-warning" role="alert">{errorText[err.code]||errorText.google}{err.detail&&<><br/><small>Teknik ayrıntı: {err.detail}</small></>}</div>}
  <div className="login-other">Siparişlerinizi bu sayfadan takip edebilirsiniz.<br/><Link href="/">Ürünleri incele →</Link></div></div></div></div></main>;
}
