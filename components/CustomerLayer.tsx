"use client";
import {useEffect,useState} from "react";
import LoginRequiredNotice from "./LoginRequiredNotice";
import "./customer-layer.css";

/**
 * Site genelindeki müşteri katmanı:
 * - Favori gibi giriş gerektiren işlemlerde Google giriş kutusunu gösterir.
 * - Teslim edilmiş siparişi olan müşteriye, değerlendirmediği ürünler için kısa bir hatırlatma gösterir.
 */
type Nudge={orderId:string;productName:string;more:number};
const DISMISS_KEY="benli-review-nudge-dismissed";
const messages:Record<string,{title:string;message:string}>={
 favorite:{title:"Favorilerin için giriş yap",message:"Beğendiğin ürünleri favorilerine eklemek ve her cihazda görmek için Google hesabınla giriş yap. Yönlendiriliyorsun…"},
 review:{title:"Değerlendirme için giriş yap",message:"Satın aldığın ürünleri değerlendirmek için Google hesabınla giriş yap. Yönlendiriliyorsun…"},
};

export default function CustomerLayer(){
 const [login,setLogin]=useState<{reason:string;next:string}|null>(null);
 const [nudge,setNudge]=useState<Nudge|null>(null);
 useEffect(()=>{
  const onLogin=(e:Event)=>{const d=(e as CustomEvent<{reason?:string;next?:string}>).detail||{};setLogin({reason:d.reason||"favorite",next:d.next||"/"})};
  window.addEventListener("benli:login-required",onLogin);
  return()=>window.removeEventListener("benli:login-required",onLogin);
 },[]);
 useEffect(()=>{
  const path=window.location.pathname;
  if(path.startsWith("/admin")||path.startsWith("/giris")||path.startsWith("/sepet"))return;
  let stop=false;
  const timer=setTimeout(()=>{
   fetch("/api/google/session",{cache:"no-store"}).then(r=>r.json()).then(async d=>{
    if(!d.user||stop)return;
    const r=await fetch("/api/hesabim/siparisler",{cache:"no-store",credentials:"same-origin"});if(!r.ok)return;
    const data=await r.json() as {orders?:{id:string;status:string;items:{name:string;productId:string;reviewed?:boolean}[]}[]};
    let dismissed:string[]=[];try{dismissed=JSON.parse(localStorage.getItem(DISMISS_KEY)||"[]")}catch{}
    const order=(data.orders||[]).find(o=>o.status==="tamamlandi"&&!dismissed.includes(o.id)&&o.items.some(i=>!i.reviewed));
    if(!order||stop)return;
    const open=order.items.filter(i=>!i.reviewed);
    setNudge({orderId:order.id,productName:open[0].name,more:open.length-1});
   }).catch(()=>{});
  },3500);
  return()=>{stop=true;clearTimeout(timer)};
 },[]);
 function dismiss(){
  if(!nudge)return;
  try{const list=JSON.parse(localStorage.getItem(DISMISS_KEY)||"[]");localStorage.setItem(DISMISS_KEY,JSON.stringify([...(Array.isArray(list)?list:[]),nudge.orderId].slice(-50)))}catch{}
  setNudge(null);
 }
 const text=login?messages[login.reason]||messages.favorite:null;
 return <>
  <LoginRequiredNotice open={Boolean(login)} next={login?.next||"/"} onClose={()=>setLogin(null)} title={text?.title} message={text?.message}/>
  {nudge&&!login&&<aside className="cl-nudge" role="status">
   <button type="button" className="cl-close" aria-label="Kapat" onClick={dismiss}>×</button>
   <span className="cl-emoji" aria-hidden="true">★</span>
   <div><strong>Siparişin teslim edildi!</strong><p><b>{nudge.productName}</b>{nudge.more>0?` ve ${nudge.more} ürün daha`:""} nasıldı? Değerlendirmen diğer müşterilere yol gösterir.</p>
    <div className="cl-actions"><a href="/giris?sekme=tamamlanan" onClick={dismiss}>Değerlendir</a><a href="/giris?sekme=tamamlanan" className="light" onClick={dismiss}>Tekrar sipariş ver</a></div></div>
  </aside>}
 </>;
}
