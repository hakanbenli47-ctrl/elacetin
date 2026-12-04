import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StorePageShell from "@/components/StorePageShell";
import JsonLd from "@/components/JsonLd";
import { loadCatalog,campaignPercentFor,priceTable } from "@/lib/catalog-page";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { categoryCopy,categoryFromSlug,categoryList,categorySlug } from "@/lib/categories";
import { SITE_URL } from "@/lib/site";
export const dynamic="force-dynamic";

type Props={params:Promise<{slug:string}>};
const money=(v:number)=>new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",maximumFractionDigits:2}).format(v);

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const c=categoryFromSlug(slug);
 if(!c)return {title:"Kategori bulunamadı | Benli Kuruyemiş",robots:{index:false,follow:true}};
 const copy=categoryCopy[c];
 // Ürünü olmayan kategori sayfası arama sonuçlarında boş sayfa olarak görünmesin.
 const hasProducts=await loadCatalog().then(x=>x.products.some(p=>p.category===c)).catch(()=>true);
 return {...(hasProducts?{}:{robots:{index:false,follow:true}}),title:`${copy.title} | Benli Kuruyemiş`,description:copy.description,alternates:{canonical:`/kategori/${slug}`},
  openGraph:{type:"website",locale:"tr_TR",url:`/kategori/${slug}`,siteName:"Benli Kuruyemiş",title:`${copy.title} | Benli Kuruyemiş`,description:copy.description,images:[{url:"/og-image.png",width:1200,height:630,alt:"Benli Kuruyemiş"}]}};
}

export default async function CategoryPage({params}:Props){
 const {slug}=await params;
 const category=categoryFromSlug(slug);
 if(!category)notFound();
 const copy=categoryCopy[category];
 const [catalog,business]=await Promise.all([loadCatalog().catch(()=>null),getBusinessInfoSafe()]);
 const items=(catalog?.products||[]).filter(p=>p.category===category).sort((a,b)=>Number(b.featured)-Number(a.featured)||a.name.localeCompare(b.name,"tr"));
 const list={"@context":"https://schema.org","@type":"ItemList",name:copy.h1,itemListElement:items.map((p,i)=>({"@type":"ListItem",position:i+1,url:`${SITE_URL}/urun/${p.slug}`,name:p.name}))};
 const breadcrumb={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Ana sayfa",item:SITE_URL+"/"},{"@type":"ListItem",position:2,name:category,item:`${SITE_URL}/kategori/${slug}`}]};
 return <StorePageShell business={business} activeCategory={category} categories={[...new Set((catalog?.products||[]).map(x=>x.category))]}>
  {items.length>0&&<JsonLd data={list}/>}<JsonLd data={breadcrumb}/>
  <nav className="sp-crumbs" aria-label="Sayfa yolu"><Link href="/">Ana sayfa</Link><span>/</span><b>{category}</b></nav>
  <section className="sp-cat-head"><span className="sp-kicker">BENLİ KURUYEMİŞ · ANTALYA</span><h1>{copy.h1}</h1><p>{copy.intro}</p></section>
  {!catalog?<p className="sp-empty">Ürünler şu anda yüklenemedi. Lütfen biraz sonra tekrar deneyin veya <Link href="/">ana sayfaya</Link> dönün.</p>
  :items.length===0?<p className="sp-empty">Bu kategoride şu anda ürün bulunmuyor. <Link href="/#urunler">Tüm ürünlere göz atın.</Link></p>
  :<div className="sp-grid">{items.map(p=>{const kg=priceTable(p,campaignPercentFor(p,catalog.shop)).prices["1000"];return <Link key={p.id} href={"/urun/"+p.slug} className="sp-card"><img src={p.image||"/images/nuts-fallback.svg"} alt={p.name} loading="lazy"/>{p.stock<=0&&<b className="sp-card-out">Stokta yok</b>}<span>{p.origin||p.category}</span><strong>{p.name}</strong>{p.cardNote&&<small>{p.cardNote}</small>}<em>{kg===null?"Fiyat sorunuz":money(kg)+" / 1 kg"}</em></Link>})}</div>}
  <nav className="sp-other" aria-label="Diğer kategoriler"><h2>Diğer kategoriler</h2>{categoryList.filter(c=>c!==category&&(!catalog||catalog.products.some(p=>p.category===c))).map(c=><Link key={c} href={"/kategori/"+categorySlug(c)}>{c} →</Link>)}</nav>
 </StorePageShell>;
}
