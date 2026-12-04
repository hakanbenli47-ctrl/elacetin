import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StorePageShell from "@/components/StorePageShell";
import ProductBuyBox from "@/components/ProductBuyBox";
import ProductReviews from "@/components/ProductReviews";
import JsonLd from "@/components/JsonLd";
import { loadCatalog,campaignPercentFor,priceTable,alsoBought } from "@/lib/catalog-page";
import FavoriteButton from "@/components/FavoriteButton";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { categorySlug } from "@/lib/categories";
import { absoluteImage } from "@/lib/public-products";
import { weightLabel } from "@/lib/pricing";
import { SITE_URL } from "@/lib/site";
export const dynamic="force-dynamic";

type Props={params:Promise<{slug:string}>};
const valid=(slug:string)=>/^[-a-z0-9]{1,120}$/.test(slug);
const money=(v:number)=>new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:2}).format(v);
const clip=(t:string,n:number)=>t.length>n?t.slice(0,n-1).replace(/\s+\S*$/,"")+"…":t;

async function find(slug:string){
 if(!valid(slug))return null;
 try{const c=await loadCatalog();const p=c.products.find(x=>x.slug===slug);return p?{...c,product:p}:null}catch{return null}
}

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const found=await find(slug);
 if(!found)return {title:"Ürün bulunamadı | Benli Kuruyemiş",robots:{index:false,follow:true}};
 const p=found.product,{prices}=priceTable(p,campaignPercentFor(p,found.shop));
 const kg=prices["1000"];
 const text=p.cardNote||p.description||`${p.name} Benli Kuruyemiş'te.`;
 const description=clip(`${p.name}${kg!==null?" 1 kg "+money(kg):""}. ${text} Antalya içi 24 saatte teslim, WhatsApp ile kolay sipariş.`,158);
 const image=absoluteImage(p.image);
 return {
  title:`${p.name} | Antalya ${p.category} - Benli Kuruyemiş`,
  description,
  alternates:{canonical:`/urun/${p.slug}`},
  openGraph:{type:"website",locale:"tr_TR",url:`/urun/${p.slug}`,siteName:"Benli Kuruyemiş",title:`${p.name} | Benli Kuruyemiş`,description,images:[{url:image,alt:p.name}]},
  twitter:{card:"summary_large_image",title:`${p.name} | Benli Kuruyemiş`,description,images:[image]},
 };
}

export default async function ProductPage({params}:Props){
 const {slug}=await params;
 const found=await find(slug);
 if(!found)notFound();
 const {product:p,products,shop,reviews}=found;
 const business=await getBusinessInfoSafe();
 const percent=campaignPercentFor(p,shop);
 const {prices,originals}=priceTable(p,percent);
 const pictures=[p.image,...(p.images||[])].filter(Boolean);
 const rating=reviews[p.id];
 const also=await alsoBought(p.id,products);
 const related=products.filter(x=>x.id!==p.id&&x.category===p.category&&!also.some(a=>a.id===x.id)).slice(0,4);
 const offered=Object.values(prices).filter((v):v is number=>v!==null);
 const url=`${SITE_URL}/urun/${p.slug}`;
 const productSchema={
  "@context":"https://schema.org","@type":"Product",
  name:p.name,description:p.description||p.cardNote||p.name,
  image:pictures.map(absoluteImage),
  sku:p.id,category:p.category,
  brand:{"@type":"Brand",name:"Benli Kuruyemiş"},
  ...(offered.length?{offers:{"@type":"AggregateOffer",url,priceCurrency:"TRY",lowPrice:Math.min(...offered),highPrice:Math.max(...offered),offerCount:offered.length,
   availability:p.stock>0?"https://schema.org/InStock":"https://schema.org/OutOfStock",
   seller:{"@id":`${SITE_URL}/#store`}}}:{}),
  ...(rating&&rating.count>0?{aggregateRating:{"@type":"AggregateRating",ratingValue:rating.average,reviewCount:rating.count,bestRating:5,worstRating:1}}:{}),
 };
 const breadcrumb={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[
  {"@type":"ListItem",position:1,name:"Ana sayfa",item:SITE_URL+"/"},
  {"@type":"ListItem",position:2,name:p.category,item:`${SITE_URL}/kategori/${categorySlug(p.category)}`},
  {"@type":"ListItem",position:3,name:p.name,item:url},
 ]};
 return <StorePageShell business={business} activeCategory={p.category} categories={[...new Set(products.map(x=>x.category))]}>
  <JsonLd data={productSchema}/><JsonLd data={breadcrumb}/>
  <nav className="sp-crumbs" aria-label="Sayfa yolu"><Link href="/">Ana sayfa</Link><span>/</span><Link href={"/kategori/"+categorySlug(p.category)}>{p.category}</Link><span>/</span><b>{p.name}</b></nav>
  <article className="sp-product">
   <div className="sp-gallery">
    <div className="sp-photo"><img src={pictures[0]||"/images/nuts-fallback.svg"} alt={p.name} fetchPriority="high"/>{p.badge&&<span className="sp-badge">{p.badge}</span>}{percent>0&&<span className="sp-sale">-%{percent}</span>}</div>
    {pictures.length>1&&<div className="sp-thumbs">{pictures.slice(1,4).map((src,i)=><img key={i} src={src} alt={`${p.name} fotoğraf ${i+2}`} loading="lazy"/>)}</div>}
   </div>
   <div className="sp-info">
    <span className="sp-kicker">{p.category.toLocaleUpperCase("tr-TR")}{p.origin?" · "+p.origin:""}</span>
    <h1>{p.name}</h1>
    <FavoriteButton productId={p.id} slug={p.slug} name={p.name} variant="page" className="sp-fav"/>
    {rating&&rating.count>0&&<p className="sp-rating" aria-label={`5 üzerinden ${rating.average} puan, ${rating.count} değerlendirme`}><span>{"★".repeat(Math.round(rating.average))}{"☆".repeat(5-Math.round(rating.average))}</span> {rating.average.toLocaleString("tr-TR")} · {rating.count} değerlendirme</p>}
    {(p.cardNote||p.description)&&<p className="sp-lead">{p.cardNote||p.description}</p>}
    <p className={"sp-stock "+(p.stock>0?"in":"out")}>{p.stock>0?"● Stokta":"Stokta yok"}{percent>0&&<> · <b>%{percent} kampanya indirimi</b></>}{(p.discount5kg||0)>0&&<> · 5 kg pakette %{p.discount5kg} avantaj</>}</p>
    <ProductBuyBox productId={p.id} slug={p.slug} name={p.name} stock={p.stock} prices={prices} originals={originals}/>
    <ul className="sp-perks"><li>250 g, 500 g, 1 kg ve 5 kg paket seçenekleri</li><li>Antalya içi kendi servisimizle 24 saatte teslim</li><li>Diğer illere PTT Kargo ile gönderim; kargo ücreti sepette gösterilir</li><li>Sipariş WhatsApp üzerinden teyit edilir, online ödeme alınmaz</li></ul>
   </div>
  </article>
  <section className="sp-details">
   <div>
    <h2>Ürün bilgileri</h2>
    {p.description&&<><h3>Açıklama</h3><p>{p.description}</p></>}
    {p.ingredients&&<><h3>İçindekiler</h3><p>{p.ingredients}</p></>}
    {p.allergens&&<><h3>Alerjen bilgisi</h3><p>{p.allergens}</p></>}
    {p.storageTip&&<><h3>Saklama önerisi</h3><p>{p.storageTip}</p></>}
    {(p.roasting||p.origin)&&<><h3>Özellikler</h3><p>{[p.origin&&"Menşei: "+p.origin,p.roasting&&"Ürün türü: "+p.roasting].filter(Boolean).join(" · ")}</p></>}
   </div>
   <div>
    <h2>Paket fiyatları</h2>
    <table className="sp-table"><tbody>{Object.entries(prices).map(([w,v])=><tr key={w}><th>{weightLabel(w)}</th><td>{v===null?"Fiyat sorunuz":money(v)}</td></tr>)}</tbody></table>
    <p className="sp-note">Fiyatlar KDV dahildir. Sepet ve kupon indirimleri ile kargo ücreti sepette hesaplanır. <Link href="/iade-ve-cayma">İade ve cayma koşulları</Link></p>
   </div>
  </section>
  <section className="sp-reviews"><ProductReviews productId={p.id} productName={p.name}/></section>
  {also.length>0&&<section className="sp-related sp-also"><span className="sp-kicker">MÜŞTERİLERİMİZİN SEÇİMİ</span><h2>Bu ürünü alanlar bunları da aldı</h2><div className="sp-grid">{also.map(r=>{const kg=priceTable(r,campaignPercentFor(r,shop)).prices["1000"];return <Link key={r.id} href={"/urun/"+r.slug} className="sp-card"><img src={r.image||"/images/nuts-fallback.svg"} alt={r.name} loading="lazy"/><span>{r.category}</span><strong>{r.name}</strong><em>{kg===null?"Fiyat sorunuz":money(kg)+" / 1 kg"}</em></Link>})}</div></section>}
  {related.length>0&&<section className="sp-related"><h2>{p.category} kategorisinden diğer ürünler</h2><div className="sp-grid">{related.map(r=>{const kg=priceTable(r,campaignPercentFor(r,shop)).prices["1000"];return <Link key={r.id} href={"/urun/"+r.slug} className="sp-card"><img src={r.image||"/images/nuts-fallback.svg"} alt={r.name} loading="lazy"/><span>{r.category}</span><strong>{r.name}</strong><em>{kg===null?"Fiyat sorunuz":money(kg)+" / 1 kg"}</em></Link>})}</div></section>}
 </StorePageShell>;
}
