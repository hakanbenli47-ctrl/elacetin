"use client";
import {useState} from "react";
import type {PaymentInfo} from "@/lib/business";
import {formatIban} from "@/lib/business";
import "./payment-box.css";

/** Havale/EFT bilgileri: IBAN kopyalama düğmesiyle. IBAN girilmemişse yalnızca ödeme yöntemi metni gösterilir. */
export default function PaymentInfoBox({info,orderId,compact=false}:{info:PaymentInfo;orderId?:string;compact?:boolean}){
 const [copied,setCopied]=useState("");
 if(!info.iban&&!info.methods)return null;
 async function copy(value:string,label:string){
  try{await navigator.clipboard.writeText(value);setCopied(label);setTimeout(()=>setCopied(""),1800)}catch{setCopied("")}
 }
 return <div className={"pb-box"+(compact?" compact":"")}>
  <div className="pb-head"><strong>Ödeme bilgileri</strong>{info.methods&&<span>{info.methods}</span>}</div>
  {info.iban&&<dl>
   {info.accountHolder&&<><dt>Alıcı</dt><dd>{info.accountHolder}</dd></>}
   {info.bankName&&<><dt>Banka</dt><dd>{info.bankName}</dd></>}
   <dt>IBAN</dt><dd className="pb-iban"><code>{formatIban(info.iban)}</code><button type="button" onClick={()=>void copy(info.iban,"iban")}>{copied==="iban"?"Kopyalandı ✓":"Kopyala"}</button></dd>
   {orderId&&<><dt>Açıklama</dt><dd className="pb-iban"><code>{orderId}</code><button type="button" onClick={()=>void copy(orderId,"id")}>{copied==="id"?"Kopyalandı ✓":"Kopyala"}</button></dd></>}
  </dl>}
  {info.iban&&<small>{orderId?"Havale/EFT açıklamasına sipariş numaranızı yazın.":"Havale/EFT açıklamasına sipariş numaranızı (BN-… ile başlar) yazın. Numara WhatsApp mesajınızda ve Siparişlerim sayfasında yer alır."} Ödemeyi siparişiniz WhatsApp üzerinden onaylandıktan sonra yapmanız önerilir.</small>}
 </div>;
}
