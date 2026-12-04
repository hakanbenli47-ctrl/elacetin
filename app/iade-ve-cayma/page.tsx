import type { Metadata } from "next";
import Link from "next/link";
import LegalShell from "@/components/LegalShell";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { fullAddress,WHATSAPP_NUMBER } from "@/lib/business";
export const dynamic="force-dynamic";

export const metadata:Metadata={
 title:"İade ve Cayma Koşulları | Benli Kuruyemiş",
 description:"Benli Kuruyemiş iade, değişim ve cayma hakkı koşulları: 14 günlük cayma süresi, gıda ürünlerindeki istisnalar, hasarlı ürün ve iade süreci.",
 alternates:{canonical:"/iade-ve-cayma"},
};

export default async function ReturnsPage(){
 const b=await getBusinessInfoSafe();
 const address=fullAddress(b);
 return <LegalShell eyebrow="İADE VE CAYMA" title="İade ve cayma koşulları" intro={<div className="bn-alert"><strong>Kısaca:</strong> Ambalajı açılmamış ürünleri teslimden itibaren 14 gün içinde iade edebilirsiniz. Hasarlı, bozuk veya yanlış gelen ürünlerde değişim ya da para iadesi yapılır; bu durumda iade kargo ücreti bize aittir.</div>}>
  <section><h2>1. Cayma hakkı (14 gün)</h2><p>Ambalajı açılmamış, kullanılmamış ve tekrar satılabilir durumdaki ürünler için teslim tarihinden itibaren 14 gün içinde herhangi bir gerekçe göstermeden cayma hakkınızı kullanabilirsiniz.</p></section>
  <section><h2>2. Cayma hakkının kullanılamadığı durumlar</h2><p>Mesafeli Sözleşmeler Yönetmeliği&apos;nin 15. maddesi uyarınca aşağıdaki durumlarda cayma hakkı kullanılamaz:</p><ul><li>Tesliminden sonra ambalajı, bandı, mührü veya paketi açılmış olup iadesi sağlık ve hijyen açısından uygun olmayan gıda ürünleri,</li><li>Çabuk bozulabilen veya son kullanma tarihi geçebilecek ürünler.</li></ul><p>Bu istisnalar ayıplı (hasarlı, bozuk, yanlış) ürünler için geçerli değildir; ayıplı ürünlerde haklarınız saklıdır.</p></section>
  <section><h2>3. İade nasıl yapılır?</h2><ol><li>Teslimden itibaren 14 gün içinde <a href={"https://wa.me/"+WHATSAPP_NUMBER} target="_blank" rel="noreferrer">WhatsApp hattımıza</a>{b.email?<> veya <a href={"mailto:"+b.email}>{b.email}</a> adresine</>:null} sipariş numaranızı (BN-… ile başlar) ve iade etmek istediğiniz ürünleri yazın.</li><li>Cayma bildiriminizden itibaren 10 gün içinde ürünleri orijinal ambalajında {address?<>şu adrese gönderin: <strong>{address}</strong></>:"size bildireceğimiz iade adresine gönderin"}.</li><li>Cayma bildiriminiz bize ulaştıktan sonra en geç 14 gün içinde, kargo ücreti dahil ödediğiniz tutar ödemede kullandığınız yönteme uygun şekilde iade edilir.</li></ol></section>
  <section><h2>4. Hasarlı, bozuk veya yanlış ürün</h2><p>Kargo paketini teslim alırken kontrol edin; pakette ezilme, yırtılma veya ıslaklık varsa kargo görevlisine hasar tespit tutanağı düzenletin. Ürün bozuk, eksik veya siparişinizden farklı geldiyse teslimden sonra en kısa sürede fotoğrafıyla birlikte bize yazın. Bu durumda 6502 sayılı Kanun kapsamındaki haklarınızı (ücretsiz değişim, bedel iadesi veya bedelden indirim) kullanabilirsiniz ve iade kargo ücreti tarafımızca karşılanır.</p></section>
  <section><h2>5. İlgili metinler</h2><p><Link href="/on-bilgilendirme-formu">Ön bilgilendirme formu</Link> ve <Link href="/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</Link> iade ve cayma hakkına ilişkin ayrıntılı hükümleri içerir.</p></section>
 </LegalShell>;
}
