import type { Metadata } from "next";
import LegalShell from "@/components/LegalShell";
import JsonLd,{ storeSchema } from "@/components/JsonLd";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { fullAddress,phoneHref,WHATSAPP_NUMBER } from "@/lib/business";
export const dynamic="force-dynamic";

export const metadata:Metadata={
 title:"İletişim | Benli Kuruyemiş Antalya",
 description:"Benli Kuruyemiş Antalya iletişim bilgileri: WhatsApp sipariş hattı 0551 555 03 02, adres, çalışma saatleri ve toptan kuruyemiş teklifi.",
 alternates:{canonical:"/iletisim"},
};

export default async function ContactPage(){
 const b=await getBusinessInfoSafe();
 const address=fullAddress(b);
 return <LegalShell eyebrow="İLETİŞİM" title="Bize ulaşın" updated={null} intro={<p>Benli Kuruyemiş, Antalya merkezli bir kuruyemiş mağazasıdır. Siparişlerinizi sitemizden oluşturup WhatsApp üzerinden teyit edebilirsiniz. Antalya içindeki siparişleri kendi servisimizle 24 saat içinde teslim ediyor, diğer illere PTT Kargo ile gönderiyoruz. Sorularınız ve toptan alımlar için bize yazın.</p>}>
  <JsonLd data={storeSchema(b)}/>
  <div className="bn-contact-grid">
   <div className="bn-contact-card"><span>WHATSAPP SİPARİŞ HATTI</span><strong><a href={"https://wa.me/"+WHATSAPP_NUMBER} target="_blank" rel="noreferrer">0551 555 03 02</a></strong><p>Sipariş, ürün ve kargo soruları için en hızlı yol.</p></div>
   <div className="bn-contact-card"><span>TELEFON</span><strong><a href={"tel:"+phoneHref(b.phone)}>{b.phone}</a></strong>{b.workingHours&&<p>{b.workingHours}</p>}</div>
   <div className="bn-contact-card"><span>ADRES</span><strong>{address||"Antalya, Türkiye"}</strong>{b.mapsUrl&&<p><a href={b.mapsUrl} target="_blank" rel="noreferrer">Google Haritalar&apos;da aç ↗</a></p>}</div>
   {b.email&&<div className="bn-contact-card"><span>E-POSTA</span><strong><a href={"mailto:"+b.email}>{b.email}</a></strong></div>}
   {b.instagram&&<div className="bn-contact-card"><span>INSTAGRAM</span><strong><a href={b.instagram} target="_blank" rel="noreferrer">Instagram sayfamız ↗</a></strong></div>}
  </div>
  <div className="bn-cta-row">
   <a href={"https://wa.me/"+WHATSAPP_NUMBER} target="_blank" rel="noreferrer">WHATSAPP&apos;TAN YAZ ↗</a>
   <a className="light" href={"https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent("Merhaba, toptan kuruyemiş için fiyat teklifi almak istiyorum.")} target="_blank" rel="noreferrer">TOPTAN TEKLİF AL ↗</a>
   <a className="light" href="/#urunler">ÜRÜNLERE GÖZ AT →</a>
  </div>
  <section><h2>Antalya&apos;da kuruyemiş</h2><p>Antep fıstığı, kaju, fındık, badem, leblebi, çekirdek, kuru meyve ve karışık çerez çeşitlerimizi 250 g, 500 g, 1 kg ve 5 kg paketlerle sunuyoruz. Antalya içindeki siparişler kendi servisimizle 24 saat içinde teslim edilir; Türkiye&apos;nin diğer illerine PTT Kargo ile gönderim yapılır. Kargo ücreti sepette gösterilir.</p>{b.deliveryTime&&<p>{b.deliveryTime}</p>}</section>
 </LegalShell>;
}
