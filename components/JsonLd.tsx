import type { BusinessInfo } from "@/lib/business";
import { BRAND,phoneHref } from "@/lib/business";
import { SITE_URL } from "@/lib/site";

/** Arama motorları için yapılandırılmış veri (schema.org). */
export default function JsonLd({data}:{data:unknown}){
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>;
}

/** Mağaza bilgisi: yönetim panelindeki işletme bilgileriyle zenginleştirilir (aynı @id ile site genelindeki kaydı tamamlar). */
export function storeSchema(b:BusinessInfo){
 const sameAs=["https://wa.me/905515550302",b.instagram].filter(Boolean);
 return {
  "@context":"https://schema.org",
  "@type":"Store",
  "@id":`${SITE_URL}/#store`,
  name:BRAND,
  ...(b.legalName?{legalName:b.legalName}:{}),
  url:SITE_URL,
  image:`${SITE_URL}/og-image.png`,
  logo:`${SITE_URL}/favicon.svg`,
  telephone:phoneHref(b.phone),
  ...(b.email?{email:b.email}:{}),
  address:{"@type":"PostalAddress",...(b.address?{streetAddress:b.address}:{}),...(b.district?{addressLocality:b.district}:{addressLocality:b.city||"Antalya"}),addressRegion:b.city||"Antalya",...(b.postalCode?{postalCode:b.postalCode}:{}),addressCountry:"TR"},
  areaServed:[{"@type":"City",name:"Antalya"},{"@type":"Country",name:"Türkiye"}],
  ...(b.mapsUrl?{hasMap:b.mapsUrl}:{}),
  ...(b.paymentMethods?{paymentAccepted:b.paymentMethods}:{}),
  currenciesAccepted:"TRY",
  sameAs,
 };
}
