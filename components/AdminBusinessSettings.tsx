"use client";
import {useEffect,useState} from "react";
import type {BusinessInfo} from "@/lib/business";
import {defaultBusinessInfo,missingLegalFields} from "@/lib/business";
import "./sales-admin.css";

type Field={key:keyof BusinessInfo;label:string;placeholder?:string;hint?:string;wide?:boolean;type?:string};
const groups:{title:string;note:string;fields:Field[]}[]=[
 {title:"İletişim ve konum",note:"Sitenin alt kısmında, İletişim sayfasında ve Google'a gönderilen mağaza bilgisinde gösterilir. Antalya aramalarında görünmek için adres ve çalışma saatleri önemlidir.",fields:[
  {key:"address",label:"Açık adres",placeholder:"Örn. Kızıltoprak Mah. 100. Yıl Blv. No: 12",wide:true},
  {key:"district",label:"İlçe",placeholder:"Örn. Muratpaşa"},
  {key:"city",label:"İl",placeholder:"Antalya"},
  {key:"postalCode",label:"Posta kodu",placeholder:"07100"},
  {key:"phone",label:"Telefon",placeholder:"0551 555 03 02"},
  {key:"email",label:"E-posta",placeholder:"info@benlikuruyemis.com.tr",type:"email"},
  {key:"workingHours",label:"Çalışma saatleri",placeholder:"Pazartesi–Cumartesi 09:00–20:00"},
  {key:"mapsUrl",label:"Google Haritalar bağlantısı",placeholder:"https://maps.app.goo.gl/...",hint:"Google İşletme Profilinizdeki “Paylaş” bağlantısı",wide:true},
  {key:"instagram",label:"Instagram bağlantısı",placeholder:"https://www.instagram.com/...",wide:true},
 ]},
 {title:"Ödeme ve teslimat",note:"IBAN ve ödeme yöntemleri sipariş ekranında, Siparişlerim sayfasında ve yasal metinlerde gösterilir. Hesap sahibinin adının bankadaki kayıtla birebir aynı olduğundan emin olun.",fields:[
  {key:"paymentMethods",label:"Ödeme yöntemleri",placeholder:"Örn. Havale/EFT veya kapıda nakit ödeme",hint:"Boş bırakıp IBAN girerseniz “Havale/EFT” yazılır.",wide:true},
  {key:"iban",label:"IBAN",placeholder:"TR00 0000 0000 0000 0000 0000 00",hint:"Sipariş ekranında ve Siparişlerim sayfasında müşteriye gösterilir.",wide:true},
  {key:"bankName",label:"Banka adı",placeholder:"Örn. Ziraat Bankası"},
  {key:"accountHolder",label:"Hesap sahibi (alıcı adı)",placeholder:"IBAN'ın kayıtlı olduğu ad soyad / unvan",wide:true},
  {key:"deliveryTime",label:"Kargoya teslim süresi",placeholder:"Örn. Onaylanan siparişler 1–3 iş günü içinde PTT Kargo'ya teslim edilir.",wide:true},
 ]},
 {title:"Yasal bilgiler",note:"Mesafeli satış sözleşmesi, ön bilgilendirme formu ve KVKK aydınlatma metninde satıcı bilgisi olarak kullanılır. Mali müşavirinizden doğru bilgileri alın.",fields:[
  {key:"legalName",label:"Resmî unvan",placeholder:"Şahıs şirketi: Ad Soyad · Şirket: Tam unvan",wide:true},
  {key:"taxOffice",label:"Vergi dairesi",placeholder:"Örn. Antalya Kurumlar"},
  {key:"taxNumber",label:"Vergi / T.C. kimlik no"},
  {key:"mersisNo",label:"MERSİS no (varsa)"},
  {key:"etbisNo",label:"ETBİS kayıt no (varsa)"},
  {key:"kepAddress",label:"KEP adresi (varsa)",wide:true},
 ]},
];

export default function AdminBusinessSettings(){
 const [info,setInfo]=useState<BusinessInfo>(defaultBusinessInfo);
 const [loaded,setLoaded]=useState(false);
 const [saving,setSaving]=useState(false);
 const [message,setMessage]=useState<{ok:boolean;text:string}|null>(null);
 useEffect(()=>{
  fetch("/api/admin/business",{cache:"no-store",credentials:"same-origin"}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||"Yüklenemedi");setInfo({...defaultBusinessInfo,...d.business})})
   .catch(e=>setMessage({ok:false,text:e instanceof Error?e.message:"İşletme bilgileri yüklenemedi."})).finally(()=>setLoaded(true));
 },[]);
 async function save(e:React.FormEvent){
  e.preventDefault();setSaving(true);setMessage(null);
  try{
   const r=await fetch("/api/admin/business",{method:"PUT",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify(info)});
   const d=await r.json();if(!r.ok)throw Error(d.error||"Kaydedilemedi");
   setInfo(d.business);setMessage({ok:true,text:"İşletme bilgileri kaydedildi. Site ve yasal sayfalar bu bilgileri hemen kullanır."});
  }catch(e){setMessage({ok:false,text:e instanceof Error?e.message:"Kaydedilemedi."})}finally{setSaving(false)}
 }
 const missing=missingLegalFields(info);
 return <form className="sa-card sa-business" onSubmit={save}>
  <div className="sa-card-head"><div><h3>İşletme bilgileri</h3><p>Bu bilgiler sitede, yasal sayfalarda ve Google'a gönderilen mağaza bilgisinde kullanılır. Boş bıraktığınız alanlar sitede gösterilmez.</p></div>
   <button type="submit" disabled={saving||!loaded}>{saving?"Kaydediliyor...":"Bilgileri kaydet"}</button></div>
  {message&&<div className={"sa-note"+(message.ok?" ok":"")}>{message.text}</div>}
  {loaded&&missing.length>0&&<div className="sa-note">Yasal sayfaların eksiksiz olması için doldurulması gerekenler: <b>{missing.join(", ")}</b></div>}
  {groups.map(g=><fieldset key={g.title} disabled={!loaded}>
   <legend>{g.title}</legend><p className="sa-sub">{g.note}</p>
   <div className="sa-fields">{g.fields.map(f=><label key={f.key} className={f.wide?"wide":""}>{f.label}
    <input type={f.type||"text"} value={info[f.key]} placeholder={f.placeholder} onChange={e=>setInfo({...info,[f.key]:e.target.value})}/>
    {f.hint&&<small>{f.hint}</small>}</label>)}</div>
  </fieldset>)}
  <p className="sa-foot">Sipariş hattı (WhatsApp 0551 555 03 02) sabittir; değiştirmek için geliştirici desteği gerekir.</p>
 </form>;
}
