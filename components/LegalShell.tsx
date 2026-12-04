import Link from "next/link";
import type { BusinessInfo } from "@/lib/business";
import { BRAND,fullAddress,phoneHref,sellerName,WHATSAPP_NUMBER } from "@/lib/business";
import "@/app/cerez-politikasi/policy.css";
import "@/app/legal.css";

export const LEGAL_UPDATED="4 Aralık 2026";
export const legalLinks:[string,string][]=[
 ["/iletisim","İletişim"],
 ["/on-bilgilendirme-formu","Ön bilgilendirme formu"],
 ["/mesafeli-satis-sozlesmesi","Mesafeli satış sözleşmesi"],
 ["/iade-ve-cayma","İade ve cayma koşulları"],
 ["/kvkk-aydinlatma-metni","KVKK aydınlatma metni"],
 ["/cerez-politikasi","Çerez politikası"],
];

export default function LegalShell({eyebrow,title,updated=LEGAL_UPDATED,intro,children}:{eyebrow:string;title:string;updated?:string|null;intro?:React.ReactNode;children:React.ReactNode}){
 return <main className="bn-policy">
  <header><Link href="/">← Benli Kuruyemiş mağazasına dön</Link><span>{eyebrow}</span></header>
  <article>
   <span className="bn-eyebrow">BENLİ KURUYEMİŞ · ANTALYA</span>
   <h1>{title}</h1>
   {updated&&<p className="bn-date">Güncellenme: {updated}</p>}
   {intro}
   {children}
   <nav className="bn-legal-nav" aria-label="Yasal bilgiler">{legalLinks.map(([href,label])=><Link key={href} href={href}>{label}</Link>)}</nav>
  </article>
 </main>;
}

/** Satıcı bilgileri tablosu: yalnızca doldurulmuş alanlar gösterilir. */
export function SellerInfo({b}:{b:BusinessInfo}){
 const rows:[string,React.ReactNode][]=[
  ["Satıcı",sellerName(b)+(b.legalName&&b.legalName!==BRAND?` (${BRAND})`:"")],
  ["Adres",fullAddress(b)||null],
  ["Telefon",<a key="t" href={"tel:"+phoneHref(b.phone)}>{b.phone}</a>],
  ["WhatsApp",<a key="w" href={"https://wa.me/"+WHATSAPP_NUMBER} target="_blank" rel="noreferrer">0551 555 03 02</a>],
  ["E-posta",b.email?<a key="e" href={"mailto:"+b.email}>{b.email}</a>:null],
  ["Vergi dairesi / no",b.taxOffice||b.taxNumber?[b.taxOffice,b.taxNumber].filter(Boolean).join(" / "):null],
  ["MERSİS no",b.mersisNo||null],
  ["ETBİS kayıt no",b.etbisNo||null],
  ["KEP adresi",b.kepAddress||null],
 ];
 return <div className="bn-seller"><table><tbody>{rows.filter(([,v])=>v).map(([k,v])=><tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table></div>;
}
