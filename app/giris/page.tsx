"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import PaymentInfoBox from "@/components/PaymentInfoBox";
import FavoriteButton from "@/components/FavoriteButton";
import {toggleFavorite,useFavorites} from "@/components/favorites-store";
import type {PaymentInfo} from "@/lib/business";
import type {Product} from "@/lib/types";
import type {ShopSettings} from "@/lib/shop";
import {campaignActive} from "@/lib/shop";
import {discountedProductPrice,priceFor} from "@/lib/pricing";
import {addLinesToCart} from "@/lib/cart-storage";
import "./login.css";
import "./account.css";

type User={name:string;email:string};
type Item={productId:string;name:string;weight:string;qty:number;subtotal:number|null;slug:string;available:boolean;stock:number;reviewed:boolean;myRating:number|null};
type MyOrder={id:string;createdAt:string;status:string;items:Item[];total:number|null;shippingFee:number|null;freeShipping:boolean;discount:number;carrier:string;trackingNo:string};
type Tab="aktif"|"tamamlanan"|"favoriler";

const money=(v:number)=>new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:2}).format(v);
const weightLabel=(w:string)=>w==="5000"?"5 kg":w==="1000"?"1 kg":w+" g";
const statusText:Record<string,{label:string;note:string}>={
 whatsapp_bekleniyor:{label:"WhatsApp mesajınız bekleniyor",note:"Siparişinizin onaylanması için WhatsApp mesajını gönderin."},
 yeni:{label:"Alındı",note:"Siparişiniz bize ulaştı, kısa süre içinde onaylanacak."},
 onaylandi:{label:"Onaylandı",note:"Siparişiniz onaylandı."},
 hazirlaniyor:{label:"Hazırlanıyor",note:"Siparişiniz özenle paketleniyor."},
 kargoda:{label:"Yolda",note:"Siparişiniz teslimat için yola çıktı."},
 tamamlandi:{label:"Teslim edildi",note:""},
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
function shortName(full:string){const parts=full.trim().split(/\s+/);return parts.length>1?`${parts[0]} ${parts[parts.length-1][0]}.`:parts[0]||""}
function GoogleIcon(){return <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.28 5.48-4.82 7.18l7.73 6C44.36 38.02 46.98 31.86 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.11 0 24s.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>}

/** Teslim edilen siparişteki bir ürün için hızlı değerlendirme formu. */
function ReviewForm({item,defaultName,onDone}:{item:Item;defaultName:string;onDone:(rating:number)=>void}){
 const [rating,setRating]=useState(item.myRating||5),[text,setText]=useState(""),[name,setName]=useState(defaultName);
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function submit(e:React.FormEvent){
  e.preventDefault();setError("");
  if(text.trim().length<15){setError("Lütfen en az 15 karakterlik bir yorum yazın.");return}
  setBusy(true);
  try{
   const r=await fetch("/api/reviews",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({productId:item.productId,name,rating,text})});
   const d=await r.json();if(!r.ok)throw Error(d.error||"Yorum gönderilemedi.");
   window.dispatchEvent(new Event("benli:reviews-updated"));onDone(rating);
  }catch(e){setError(e instanceof Error?e.message:"Yorum gönderilemedi.")}finally{setBusy(false)}
 }
 return <form className="ac-review" onSubmit={submit}>
  <div className="ac-stars" role="radiogroup" aria-label="Puanınız">{[1,2,3,4,5].map(n=><button type="button" key={n} role="radio" aria-checked={rating===n} aria-label={n+" yıldız"} className={n<=rating?"on":""} onClick={()=>setRating(n)}>★</button>)}<span>{["","Beğenmedim","İdare eder","Fena değil","Çok beğendim","Bayıldım!"][rating]}</span></div>
  <textarea rows={3} maxLength={1000} value={text} onChange={e=>setText(e.target.value)} placeholder={`${item.name} nasıldı? Tazelik, lezzet, paketleme…`}/>
  <div className="ac-review-row"><label>Görünecek ad<input value={name} maxLength={55} onChange={e=>setName(e.target.value)}/></label><button type="submit" disabled={busy}>{busy?"Gönderiliyor…":item.reviewed?"Yorumu güncelle":"Yorumu gönder"}</button></div>
  {error&&<p className="ac-error">{error}</p>}
 </form>;
}

function OrderCard({o,payment,userName,onReorder,onReviewed}:{o:MyOrder;payment:PaymentInfo|null;userName:string;onReorder:(o:MyOrder)=>void;onReviewed:(orderId:string,productId:string,rating:number)=>void}){
 const s=statusText[o.status]||{label:o.status,note:""};
 const done=o.status==="tamamlandi";
 const step=steps.indexOf(o.status==="whatsapp_bekleniyor"?"yeni":o.status);
 const awaitingPayment=["whatsapp_bekleniyor","yeni","onaylandi"].includes(o.status);
 const [open,setOpen]=useState<string|null>(null);
 const pending=o.items.filter(i=>!i.reviewed).length;
 return <article className={"ac-order "+(done?"done":"")}>
  <header><div><span>SİPARİŞ NO</span><strong>{o.id}</strong></div><div><span>TARİH</span><strong>{new Date(o.createdAt).toLocaleDateString("tr-TR",{day:"2-digit",month:"long",year:"numeric"})}</strong></div><div><span>TUTAR</span><strong>{o.total===null?"—":money(o.total)}</strong></div><em className={"ac-status s-"+o.status}>{s.label}</em></header>
  {!done&&<div className="ac-steps" aria-label={"Sipariş durumu: "+s.label}>{["Alındı","Onaylandı","Hazırlanıyor","Yolda","Teslim"].map((label,i)=><span key={label} className={i<=step?"on":""}>{label}</span>)}</div>}
  {s.note&&<p className="ac-note">{s.note}</p>}
  {done&&pending>0&&<p className="ac-review-cta">★ Afiyet olsun! Aldığın ürünleri değerlendirerek diğer müşterilere yol gösterebilirsin.</p>}
  <ul className="ac-items">{o.items.map(it=><li key={it.productId+it.weight}>
   <div className="ac-item-main">{it.slug?<Link href={"/urun/"+it.slug}>{it.name}</Link>:<b>{it.name}</b>}<span>{weightLabel(it.weight)} × {it.qty}</span><strong>{it.subtotal===null?"—":money(it.subtotal)}</strong></div>
   {done&&<div className="ac-item-actions">
    {it.reviewed&&open!==it.productId?<span className="ac-reviewed">{"★".repeat(it.myRating||0)}{"☆".repeat(5-(it.myRating||0))} Değerlendirdin · <button type="button" onClick={()=>setOpen(it.productId)}>Düzenle</button></span>
     :open===it.productId?<button type="button" className="ac-link" onClick={()=>setOpen(null)}>Vazgeç</button>
     :<button type="button" className="ac-rate" onClick={()=>setOpen(it.productId)}>★ Değerlendir</button>}
   </div>}
   {open===it.productId&&<ReviewForm item={it} defaultName={shortName(userName)} onDone={r=>{onReviewed(o.id,it.productId,r);setOpen(null)}}/>}
  </li>)}</ul>
  <footer>
   <span>{o.discount>0&&<>İndirim: −{money(o.discount)} · </>}Kargo: {o.freeShipping?"Ücretsiz":o.shippingFee===null?"—":money(o.shippingFee)}</span>
   {o.trackingNo&&<span>Takip: <b>{o.carrier?o.carrier+" · ":""}{o.trackingNo}</b></span>}
   {o.status==="whatsapp_bekleniyor"&&<a className="ac-wa" href={"https://wa.me/905515550302?text="+encodeURIComponent(`Merhaba, ${o.id} numaralı sipariş talebim için yazıyorum.`)} target="_blank" rel="noreferrer">WhatsApp mesajını gönder ↗</a>}
   {done&&<button type="button" className="ac-reorder" onClick={()=>onReorder(o)} disabled={!o.items.some(i=>i.available)}>↻ Tekrar sipariş ver</button>}
  </footer>
  {awaitingPayment&&payment&&payment.iban&&<PaymentInfoBox info={payment} orderId={o.id} compact/>}
 </article>;
}

function ProductTile({p,price,onAdd}:{p:Product;price:number|null;onAdd:(p:Product)=>void}){
 return <article className="ac-tile">
  <Link href={"/urun/"+p.slug} className="ac-tile-img"><img src={p.image||"/images/nuts-fallback.svg"} alt={p.name} loading="lazy"/></Link>
  <div className="ac-tile-fav"><FavoriteButton productId={p.id} slug={p.slug} name={p.name}/></div>
  <span className="ac-tile-cat">{p.category}</span>
  <Link href={"/urun/"+p.slug} className="ac-tile-name">{p.name}</Link>
  <div className="ac-tile-bottom"><span>{price===null?"Fiyat sorunuz":<><b>{money(price)}</b> / 1 kg</>}</span>
   <button type="button" disabled={p.stock<1||price===null} onClick={()=>onAdd(p)}>{p.stock<1?"Tükendi":"Sepete ekle"}</button></div>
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
 const [tab,setTab]=useState<Tab>("aktif");
 const [tabFromUrl,setTabFromUrl]=useState(false);
 const [catalog,setCatalog]=useState<Product[]>([]);
 const [shop,setShop]=useState<ShopSettings|null>(null);
 const [toast,setToast]=useState("");
 const favorites=useFavorites();
 useEffect(()=>{
  const q=new URLSearchParams(window.location.search);
  const code=q.get("error");if(code)setErr({code,detail:q.get("detay")||""});
  setNext(safeNext(q.get("next")));
  const sekme=q.get("sekme");if(sekme==="tamamlanan"||sekme==="favoriler"||sekme==="aktif"){setTab(sekme);setTabFromUrl(true)}
  fetch("/api/google/session",{cache:"no-store"}).then(r=>r.json()).then(d=>{setUser(d.user);setConfigured(Boolean(d.configured))}).catch(()=>{}).finally(()=>setLoaded(true));
 },[]);
 useEffect(()=>{
  if(!user)return;
  fetch("/api/hesabim/siparisler",{cache:"no-store",credentials:"same-origin"}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||"Siparişler yüklenemedi.");setOrders(d.orders||[]);setPayment(d.payment||null)})
   .catch(e=>{setOrders([]);setOrdersError(e instanceof Error?e.message:"Siparişler yüklenemedi.")});
  Promise.all([fetch("/api/products",{cache:"no-store"}).then(r=>r.ok?r.json():{products:[]}),fetch("/api/shop",{cache:"no-store"}).then(r=>r.ok?r.json():{settings:null})])
   .then(([p,s])=>{setCatalog(Array.isArray(p.products)?p.products:[]);setShop(s.settings||null)}).catch(()=>{});
 },[user]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(""),3200);return()=>clearTimeout(t)},[toast]);
 const active=useMemo(()=>(orders||[]).filter(o=>o.status!=="tamamlandi"),[orders]);
 const done=useMemo(()=>(orders||[]).filter(o=>o.status==="tamamlandi"),[orders]);
 useEffect(()=>{if(!tabFromUrl&&orders&&!active.length&&done.length)setTab("tamamlanan")},[orders,active.length,done.length,tabFromUrl]);
 const price=(p:Product)=>discountedProductPrice(p,"1000",shop&&campaignActive(shop)&&shop.campaign.productIds.includes(p.id)?shop.campaign.percent:0)??priceFor(p,"1000");
 const favProducts=useMemo(()=>favorites.ids.map(id=>catalog.find(p=>p.id===id)).filter((p):p is Product=>Boolean(p)),[favorites.ids,catalog]);
 const recommendations=useMemo(()=>{
  const bought=new Set((orders||[]).flatMap(o=>o.items.map(i=>i.productId)));
  const liked=new Set(favorites.ids);
  const cats=new Set([...catalog.filter(p=>bought.has(p.id)||liked.has(p.id)).map(p=>p.category)]);
  return catalog.filter(p=>p.active&&p.stock>0&&!bought.has(p.id)&&!liked.has(p.id)&&priceFor(p,"1000")!==null)
   .sort((a,b)=>Number(cats.has(b.category))-Number(cats.has(a.category))||Number(b.featured)-Number(a.featured)||a.name.localeCompare(b.name,"tr")).slice(0,4);
 },[catalog,orders,favorites.ids]);
 const toReview=done.reduce((n,o)=>n+o.items.filter(i=>!i.reviewed).length,0);

 async function logout(){await fetch("/api/google/logout",{method:"POST"});setUser(null);setOrders(null)}
 function addOne(p:Product){const n=addLinesToCart([{productId:p.id,weight:"1000",qty:1,stock:p.stock}]);setToast(n?`${p.name} (1 kg) sepete eklendi.`:"Bu ürün için stok sınırına ulaştınız.")}
 function reorder(o:MyOrder){
  const n=addLinesToCart(o.items.filter(i=>i.available).map(i=>({productId:i.productId,weight:i.weight,qty:i.qty,stock:i.stock})));
  const skipped=o.items.length-n;
  if(!n){setToast("Bu siparişteki ürünler şu anda stokta yok.");return}
  setToast(skipped>0?`${n} ürün sepete eklendi; ${skipped} ürün stokta olmadığı için eklenemedi. Sepete yönlendiriliyorsunuz…`:"Ürünler sepete eklendi. Sepete yönlendiriliyorsunuz…");
  setTimeout(()=>window.location.assign("/sepet"),skipped>0?2200:900);
 }
 function markReviewed(orderId:string,productId:string,rating:number){
  setOrders(list=>(list||[]).map(o=>({...o,items:o.items.map(i=>i.productId===productId?{...i,reviewed:true,myRating:rating}:i)})));
  setToast("Teşekkürler! Değerlendirmen ürün sayfasında yayımlandı.");
  void orderId;
 }

 if(user)return <main className="ac-page">
  <header className="ac-top"><Link href="/" className="ac-brand">✦ BENLİ <small>KURUYEMİŞ</small></Link><nav><Link href="/sepet">Sepetim</Link><Link href="/" className="ac-back">← Mağazaya dön</Link></nav></header>
  <section className="ac-wrap">
   <div className="ac-hello"><div><span>HESABIM</span><h1>Merhaba, {user.name.split(" ")[0]}</h1><p>{user.email}</p></div><div className="ac-hello-actions"><Link href="/#urunler" className="ac-primary">Alışverişe devam et</Link><button type="button" onClick={()=>void logout()}>Oturumu kapat</button></div></div>
   <div className="ac-summary">
    <button type="button" onClick={()=>setTab("aktif")}><b>{active.length}</b><span>Devam eden sipariş</span></button>
    <button type="button" onClick={()=>setTab("tamamlanan")}><b>{done.length}</b><span>Teslim edilen sipariş</span></button>
    <button type="button" onClick={()=>setTab("favoriler")}><b>{favorites.ids.length}</b><span>Favori ürün</span></button>
    <button type="button" onClick={()=>setTab("tamamlanan")} className={toReview?"hot":""}><b>{toReview}</b><span>Değerlendirme bekleyen</span></button>
   </div>
   <div className="ac-tabs" role="tablist">
    <button type="button" role="tab" aria-selected={tab==="aktif"} className={tab==="aktif"?"active":""} onClick={()=>setTab("aktif")}>Siparişlerim <b>{active.length}</b></button>
    <button type="button" role="tab" aria-selected={tab==="tamamlanan"} className={tab==="tamamlanan"?"active":""} onClick={()=>setTab("tamamlanan")}>Tamamlanan siparişler <b>{done.length}</b></button>
    <button type="button" role="tab" aria-selected={tab==="favoriler"} className={tab==="favoriler"?"active":""} onClick={()=>setTab("favoriler")}>♥ Favorilerim <b>{favorites.ids.length}</b></button>
   </div>
   {tab==="favoriler"?(
    favorites.status==="loading"||favorites.status==="idle"?<p className="ac-empty">Favorileriniz yükleniyor...</p>
    :favProducts.length===0?<div className="ac-empty">Henüz favori ürününüz yok.<br/>Ürünlerdeki ♥ simgesine dokunarak beğendiklerinizi buraya ekleyebilirsiniz.<br/><Link href="/#urunler">Ürünlere göz atın →</Link></div>
    :<><div className="ac-fav-head"><span>{favProducts.length} favori ürün</span><button type="button" onClick={()=>{let n=0;for(const p of favProducts)if(p.stock>0&&priceFor(p,"1000")!==null)n+=addLinesToCart([{productId:p.id,weight:"1000",qty:1,stock:p.stock}]);setToast(n?`${n} favori ürün 1 kg olarak sepete eklendi.`:"Stokta favori ürün bulunmuyor.")}}>Tümünü sepete ekle (1 kg)</button></div>
     <div className="ac-grid">{favProducts.map(p=><ProductTile key={p.id} p={p} price={price(p)} onAdd={addOne}/>)}</div>
     {favorites.ids.length>favProducts.length&&catalog.length>0&&<p className="ac-foot">Satıştan kalkan {favorites.ids.length-favProducts.length} favori ürün gösterilmiyor. <button type="button" className="ac-link" onClick={()=>{for(const id of favorites.ids)if(!catalog.some(p=>p.id===id))void toggleFavorite(id)}}>Listeden temizle</button></p>}</>
   ):orders===null?<p className="ac-empty">Siparişleriniz yükleniyor...</p>
   :ordersError?<p className="ac-empty">{ordersError}</p>
   :(tab==="aktif"?active:done).length===0?<div className="ac-empty">{tab==="aktif"?<>Devam eden siparişiniz yok.<br/><Link href="/#urunler">Ürünlere göz atın →</Link></>:<>Henüz teslim edilen siparişiniz yok.<br/>Siparişiniz teslim edildiğinde burada değerlendirebilir ve tek tıkla tekrar sipariş verebilirsiniz.</>}</div>
   :<div className="ac-list">{(tab==="aktif"?active:done).map(o=><OrderCard key={o.id} o={o} payment={payment} userName={user.name} onReorder={reorder} onReviewed={markReviewed}/>)}</div>}

   {recommendations.length>0&&<section className="ac-reco"><div className="ac-reco-head"><span>SANA ÖZEL</span><h2>Bunları da sevebilirsin</h2></div><div className="ac-grid">{recommendations.map(p=><ProductTile key={p.id} p={p} price={price(p)} onAdd={addOne}/>)}</div></section>}
   <p className="ac-foot">Burada yalnızca bu Google hesabıyla verdiğiniz siparişler ve favorileriniz görünür. İptal edilen siparişler listelenmez. Sorularınız için <a href="https://wa.me/905515550302" target="_blank" rel="noreferrer">WhatsApp hattımıza</a> yazabilirsiniz.</p>
  </section>
  {toast&&<div className="ac-toast" role="status">{toast}{!toast.includes("yönlendiriliyorsunuz")&&toast.includes("sepete")&&<Link href="/sepet">Sepete git →</Link>}</div>}
 </main>;

 return <main className="login-page"><div className="login-layout"><div className="login-poster"><Link href="/" className="login-brand">✦ BENLİ <small>KURUYEMİŞ</small></Link><div><span>BENLİ DÜNYASINA HOŞ GELDİNİZ</span><h1>Lezzete<br/><em>bir adım daha</em><br/>yaklaşın.</h1><p>Kuruyemiş keyfi artık daha yakın.</p></div></div><div className="login-main"><Link href="/" className="login-back">← Mağazaya dön</Link><div className="login-content"><div className="login-symbol">B</div><span>MÜŞTERİ GİRİŞİ</span><h2>Hoş geldiniz.</h2><p>Sipariş vermek, siparişlerinizi takip etmek ve favorilerinizi kaydetmek için Google hesabınızla giriş yapın.</p>
  <a className={`google-button ${loaded&&!configured?"disabled":""}`} href={"/api/google/start?next="+encodeURIComponent(next)} onClick={e=>{if(loaded&&!configured)e.preventDefault()}}><GoogleIcon/> Google ile giriş yap</a>
  {!loaded&&<p>Yükleniyor...</p>}
  {loaded&&!configured&&<div className="login-warning">{errorText.kurulum}</div>}
  {err&&<div className="login-warning" role="alert">{errorText[err.code]||errorText.google}{err.detail&&<><br/><small>Teknik ayrıntı: {err.detail}</small></>}</div>}
  <ul className="login-perks"><li>♥ Favorilerini kaydet, her cihazdan ulaş</li><li>📦 Siparişlerini adım adım takip et</li><li>↻ Tek tıkla tekrar sipariş ver</li></ul>
  <div className="login-other">Siparişlerinizi bu sayfadan takip edebilirsiniz.<br/><Link href="/">Ürünleri incele →</Link></div></div></div></div></main>;
}
