import Link from "next/link";
import type { BusinessInfo } from "@/lib/business";
import { WHATSAPP_NUMBER } from "@/lib/business";
import { categoryList,categorySlug } from "@/lib/categories";
import { legalLinks } from "@/components/LegalShell";
import "@/app/store-pages.css";

/** Ürün ve kategori sayfalarının ortak üst ve alt kısmı. */
export default function StorePageShell({business,children,activeCategory,categories}:{business:BusinessInfo;children:React.ReactNode;activeCategory?:string;categories?:string[]}){
 const shown=categoryList.filter(c=>!categories?.length||categories.includes(c)||c===activeCategory);
 return <div className="sp">
  <header className="sp-header">
   <Link href="/" className="sp-logo" aria-label="Benli Kuruyemiş ana sayfa"><span>B<em>✦</em></span><b>BENLİ<small>KURUYEMİŞ</small></b></Link>
   <nav className="sp-nav" aria-label="Kategoriler">{shown.map(c=><Link key={c} href={"/kategori/"+categorySlug(c)} className={activeCategory===c?"active":""}>{c}</Link>)}</nav>
   <div className="sp-actions"><Link href="/#urunler">Tüm ürünler</Link><Link href="/sepet" className="sp-cart">Sepetim</Link></div>
  </header>
  <main className="sp-main">{children}</main>
  <footer className="sp-footer">
   <div><strong>BENLİ KURUYEMİŞ</strong><p>Antalya merkezli kuruyemiş mağazası. Antalya içi kendi servisimizle 24 saatte teslim. {business.district?business.district+", ":""}{business.city||"Antalya"}.</p><p><a href={"https://wa.me/"+WHATSAPP_NUMBER} target="_blank" rel="noreferrer">WhatsApp: 0551 555 03 02</a></p></div>
   <div><strong>KATEGORİLER</strong>{shown.map(c=><Link key={c} href={"/kategori/"+categorySlug(c)}>{c}</Link>)}</div>
   <div><strong>BİLGİ</strong>{legalLinks.map(([href,label])=><Link key={href} href={href}>{label}</Link>)}</div>
  </footer>
 </div>;
}
