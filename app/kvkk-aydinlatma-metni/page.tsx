import type { Metadata } from "next";
import Link from "next/link";
import LegalShell,{ SellerInfo } from "@/components/LegalShell";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { sellerName,WHATSAPP_NUMBER } from "@/lib/business";
export const dynamic="force-dynamic";

export const metadata:Metadata={
 title:"KVKK Aydınlatma Metni | Benli Kuruyemiş",
 description:"Benli Kuruyemiş kişisel verilerin korunması aydınlatma metni: hangi verilerin, hangi amaçla ve hangi hukuki sebeple işlendiği ve haklarınız.",
 alternates:{canonical:"/kvkk-aydinlatma-metni"},
};

export default async function KvkkPage(){
 const b=await getBusinessInfoSafe();
 const name=sellerName(b);
 return <LegalShell eyebrow="KİŞİSEL VERİLER" title="KVKK aydınlatma metni" intro={<p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu&apos;nun (KVKK) 10. maddesi uyarınca, veri sorumlusu sıfatıyla {name} tarafından kişisel verilerinizin işlenmesine ilişkin olarak sizi bilgilendirmek amacıyla hazırlanmıştır.</p>}>
  <section><h2>1. Veri sorumlusu</h2><SellerInfo b={b}/></section>
  <section><h2>2. İşlenen kişisel veriler</h2><ul>
   <li><strong>Sipariş bilgileri:</strong> ad soyad, telefon numarası, e-posta adresi (isteğe bağlı), teslimat adresi, sipariş notu, sipariş edilen ürünler ve tutarlar.</li>
   <li><strong>Google ile giriş:</strong> sipariş verebilmek için Google hesabınızla giriş yaptığınızda adınız, e-posta adresiniz ve Google hesap kimliğiniz; siparişleriniz bu kimlikle hesabınıza bağlanır ve Siparişlerim sayfasında size gösterilir.</li>
   <li><strong>Ürün yorumları:</strong> yorumda paylaştığınız isim, puan ve yorum metni.</li>
   <li><strong>Analitik veriler:</strong> yalnızca çerez iznini kabul ederseniz, rastgele oluşturulan anonim ziyaretçi kimliğiyle sayfa ve ürün görüntüleme, tıklama ve sepete ekleme hareketleri. Ayrıntılar <Link href="/cerez-politikasi">Çerez politikası</Link>ndadır.</li>
  </ul><p>Sitede online ödeme alınmadığından kart bilgileriniz işlenmez. Havale/EFT ile ödeme yaptığınızda gönderen adı ve tutar bilgisi banka hesap hareketlerinde yer alır.</p></section>
  <section><h2>3. İşleme amaçları</h2><ul>
   <li>Sipariş talebinizin alınması, teyidi, hazırlanması ve kargoya verilmesi,</li>
   <li>Sipariş, teslimat ve iade süreçleriyle ilgili sizinle iletişime geçilmesi,</li>
   <li>Fatura düzenlenmesi ve yasal saklama yükümlülüklerinin yerine getirilmesi,</li>
   <li>Talep ve şikâyetlerinizin yanıtlanması,</li>
   <li>İzin vermeniz hâlinde sitenin kullanımının anonim olarak ölçülmesi ve geliştirilmesi.</li>
  </ul></section>
  <section><h2>4. Hukuki sebepler</h2><p>Kişisel verileriniz KVKK&apos;nın 5. maddesinin 2. fıkrasındaki; <strong>bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması</strong> (c bendi), <strong>veri sorumlusunun hukuki yükümlülüğünü yerine getirebilmesi</strong> (ç bendi) ve <strong>temel hak ve özgürlüklerinize zarar vermemek kaydıyla veri sorumlusunun meşru menfaati</strong> (f bendi) hukuki sebeplerine dayanılarak işlenir. Analitik ölçüm ise yalnızca <strong>açık rızanıza</strong> dayanır ve rızanızı dilediğiniz an Çerez ayarları üzerinden geri alabilirsiniz.</p></section>
  <section><h2>5. Aktarım</h2><p>Kişisel verileriniz yalnızca yukarıdaki amaçlar için gerekli olduğu ölçüde; teslimat için <strong>PTT Kargo</strong>&apos;ya, mali yükümlülükler için mali müşavire ve talep hâlinde yetkili kamu kurumlarına aktarılabilir. Sipariş görüşmeleri WhatsApp üzerinden yürütülür.</p><p>Site ve veritabanı, sunucuları yurt dışında bulunabilen bulut hizmet sağlayıcılarında (Vercel, Supabase) barındırılmaktadır. Bu barındırma kapsamında gerçekleşebilecek yurt dışı aktarımlar KVKK&apos;nın 9. maddesine uygun olarak yapılır.</p></section>
  <section><h2>6. Toplama yöntemi ve saklama süresi</h2><p>Verileriniz sitedeki sipariş formu, Google ile giriş, yorum formu ve WhatsApp yazışmaları aracılığıyla elektronik ortamda toplanır. Sipariş ve fatura kayıtları ilgili mevzuatta öngörülen süreler (Türk Ticaret Kanunu ve Vergi Usul Kanunu kapsamında 10 yıla kadar) boyunca saklanır. Analitik kayıtlar 90 gün sonra otomatik olarak silinir. Süresi dolan veriler silinir, yok edilir veya anonim hâle getirilir.</p></section>
  <section><h2>7. Haklarınız</h2><p>KVKK&apos;nın 11. maddesi uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme, yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini, KVKK&apos;nın 7. maddesindeki şartlar çerçevesinde silinmesini veya yok edilmesini isteme, bu işlemlerin aktarıldığı üçüncü kişilere bildirilmesini isteme, münhasıran otomatik sistemlerle analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme ve kanuna aykırı işleme sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme haklarına sahipsiniz.</p></section>
  <section><h2>8. Başvuru</h2><p>Haklarınıza ilişkin taleplerinizi {b.email?<><a href={"mailto:"+b.email}>{b.email}</a> adresine, </>:null}{b.kepAddress?<>{b.kepAddress} KEP adresine, </>:null}<a href={"https://wa.me/"+WHATSAPP_NUMBER} target="_blank" rel="noreferrer">WhatsApp hattımıza</a> yazılı olarak veya yukarıdaki adrese iletebilirsiniz. Başvurunuz en geç 30 gün içinde ücretsiz olarak sonuçlandırılır.</p></section>
 </LegalShell>;
}
