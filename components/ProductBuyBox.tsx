"use client";
import {useEffect,useState} from "react";
import {weightLabel,weightOptions} from "@/lib/pricing";

type Line={productId:string;weight:string;qty:number};
const format=(v:number)=>new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:2}).format(v);
const track=(event:string,target:string)=>window.dispatchEvent(new CustomEvent("benli:track",{detail:{event,target}}));

/** Ürün sayfasında gramaj seçip sepete ekleme. Sepet, ana sayfa ve /sepet ile aynı tarayıcı kaydını kullanır. */
export default function ProductBuyBox({productId,slug,name,stock,prices,originals}:{productId:string;slug:string;name:string;stock:number;prices:Record<string,number|null>;originals:Record<string,number|null>}){
 const [weight,setWeight]=useState<string>("1000");
 const [qty,setQty]=useState(1);
 const [added,setAdded]=useState("");
 const [error,setError]=useState("");
 useEffect(()=>{track("product_view",slug)},[slug]);
 const price=prices[weight]??null,original=originals[weight]??null;
 const available=stock>0;
 function add(){
  setError("");
  if(!available){setError("Bu ürün şu anda stokta yok.");return}
  if(price===null){setError("Bu paketin fiyatı henüz belirlenmedi.");return}
  try{
   const raw=JSON.parse(localStorage.getItem("benli-cart")||"[]");
   const lines:Line[]=Array.isArray(raw)?raw.filter((x:Line)=>x&&typeof x.productId==="string"&&weightOptions.includes(String(x.weight) as typeof weightOptions[number])&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<100):[];
   const inCart=lines.filter(l=>l.productId===productId).reduce((n,l)=>n+l.qty,0);
   if(inCart+qty>stock){setError(`Stokta en fazla ${stock} paket var; sepetinizde ${inCart} paket bulunuyor.`);return}
   const found=lines.find(l=>l.productId===productId&&l.weight===weight);
   if(found)found.qty=Math.min(99,found.qty+qty);else lines.push({productId,weight,qty});
   localStorage.setItem("benli-cart",JSON.stringify(lines));
   track("add_to_cart",slug);
   setAdded(`${weightLabel(weight)} × ${qty} sepete eklendi.`);
  }catch{setError("Sepet kaydedilemedi. Tarayıcınızın depolama iznini kontrol edin.")}
 }
 return <div className="sp-buy">
  <div className="sp-weights" role="group" aria-label="Paket seçimi">{weightOptions.map(w=><button type="button" key={w} aria-pressed={weight===w} className={weight===w?"active":""} onClick={()=>{setWeight(w);setAdded("")}}>
   <span>{weightLabel(w)}</span><strong>{prices[w]===null?"Fiyat sorunuz":format(prices[w] as number)}</strong></button>)}</div>
  <div className="sp-buy-row">
   <div className="sp-price">{original!==null&&price!==null&&original>price&&<del>{format(original)}</del>}<strong>{price===null?"Fiyat sorunuz":format(price)}</strong><small>{weightLabel(weight)} paket · KDV dahil</small></div>
   <div className="sp-qty"><button type="button" aria-label="Adedi azalt" onClick={()=>setQty(q=>Math.max(1,q-1))}>−</button><span aria-live="polite">{qty}</span><button type="button" aria-label="Adedi artır" onClick={()=>setQty(q=>Math.min(99,q+1))}>+</button></div>
   <button type="button" className="sp-add" disabled={!available||price===null} onClick={add}>{!available?"STOKTA YOK":"SEPETE EKLE"}</button>
  </div>
  {added&&<div className="sp-added" role="status">{added} <a href="/sepet">Sepete git →</a></div>}
  {error&&<div className="sp-error" role="alert">{error}</div>}
  <a className="sp-whatsapp" href={"https://wa.me/905515550302?text="+encodeURIComponent(`Merhaba, ${name} ürünü hakkında bilgi almak istiyorum.`)} target="_blank" rel="noreferrer">Bu ürünü WhatsApp&apos;tan sor ↗</a>
 </div>;
}
