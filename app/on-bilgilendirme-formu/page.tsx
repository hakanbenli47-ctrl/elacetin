import type { Metadata } from "next";
import Link from "next/link";
import LegalShell,{ SellerInfo } from "@/components/LegalShell";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { formatIban,fullAddress,paymentInfo,sellerName } from "@/lib/business";
export const dynamic="force-dynamic";

export const metadata:Metadata={
 title:"Ön Bilgilendirme Formu | Benli Kuruyemiş",
 description:"Benli Kuruyemiş mesafeli satış ön bilgilendirme formu: satıcı bilgileri, ürün ve fiyat, ödeme, teslimat ve cayma hakkı koşulları.",
 alternates:{canonical:"/on-bilgilendirme-formu"},
};

export default async function PreInformationPage(){
 const b=await getBusinessInfoSafe();
 return <LegalShell eyebrow="ÖN BİLGİLENDİRME" title="Ön bilgilendirme formu" intro={<div className="bn-alert">Bu form, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca sipariş talebinizden önce sizi bilgilendirmek için hazırlanmıştır. Sipariş formundaki onay kutusunu işaretleyerek bu formu okuduğunuzu kabul edersiniz.</div>}>
  <section><h2>1. Satıcı bilgileri</h2><SellerInfo b={b}/></section>
  <section><h2>2. Ürünlerin temel nitelikleri</h2><p>Satışa konu ürünlerin adı, kategorisi, gramajı (250 g, 500 g, 1 kg veya 5 kg), adedi, içerik ve alerjen bilgileri ürün sayfalarında ve sipariş özetinde yer alır. Kuruyemiş ve kuru meyveler doğal ürünler olduğundan renk, boyut ve görünüşte küçük farklılıklar olabilir; ürün fotoğrafları temsilî olabilir.</p></section>
  <section><h2>3. Fiyat, kargo ve toplam tutar</h2><p>Ürün fiyatları Türk Lirası cinsinden ve vergiler dahil olarak gösterilir. PTT Kargo ücreti, varsa ücretsiz kargo sınırı ve uygulanan indirimler sepette ayrıca gösterilir. Ödenecek toplam tutar, sipariş talebi oluşturulmadan önce sipariş ekranında ve WhatsApp mesajında açıkça yazılır.</p></section>
  <section><h2>4. Siparişin kesinleşmesi ve ödeme</h2><p>Sitede oluşturulan kayıt bir sipariş talebidir. Talep, WhatsApp üzerinden gönderdiğiniz mesajın satıcı tarafından teyit edilmesiyle kesinleşir. Online ödeme alınmaz.</p><p>{paymentInfo(b).methods?<>Kabul edilen ödeme yöntemleri: <strong>{paymentInfo(b).methods}</strong>.</>:"Ödeme yöntemi sipariş teyidi sırasında WhatsApp üzerinden iletilir."}{b.iban&&<> Havale/EFT ödemeleri <strong>{paymentInfo(b).accountHolder||sellerName(b)}</strong> adına{b.bankName?<> {b.bankName}</>:null} <strong>{formatIban(b.iban)}</strong> IBAN numaralı hesaba, açıklamaya sipariş numarası yazılarak yapılır.</>}</p></section>
  <section><h2>5. Teslimat</h2><p>Antalya il sınırları içindeki siparişler, sipariş teyidinden itibaren 24 saat içinde kendi servisimizle sipariş formunda belirttiğiniz adrese teslim edilir. Diğer illere ürünler PTT Kargo ile gönderilir. {b.deliveryTime||"Onaylanan siparişler mümkün olan en kısa sürede kargoya verilir."} Teslimat süresi, siparişin teyit tarihinden itibaren yasal üst sınır olan 30 günü aşamaz. Kargo takip numarası WhatsApp üzerinden paylaşılır.</p></section>
  <section><h2>6. Cayma hakkı</h2><p>Ambalajı açılmamış, kullanılmamış ve tekrar satılabilir durumdaki ürünler için teslim tarihinden itibaren <strong>14 gün</strong> içinde herhangi bir gerekçe göstermeden ve cezai şart ödemeden cayma hakkınızı kullanabilirsiniz.</p><p>Mesafeli Sözleşmeler Yönetmeliği&apos;nin 15. maddesi uyarınca; çabuk bozulabilen veya son kullanma tarihi geçebilecek ürünlerde ve tesliminden sonra ambalajı, bandı, mührü veya paketi açılmış olup iadesi sağlık ve hijyen açısından uygun olmayan gıda ürünlerinde cayma hakkı kullanılamaz. Ayrıntılar ve iade süreci için <Link href="/iade-ve-cayma">İade ve cayma koşulları</Link> sayfasına bakın.</p><p>Cayma bildiriminizi WhatsApp hattımıza{b.email?<> veya <a href={"mailto:"+b.email}>{b.email}</a> adresine</>:null} yazılı olarak iletebilirsiniz. {fullAddress(b)?<>İade adresi: <strong>{fullAddress(b)}</strong>.</>:"İade adresi cayma bildiriminize yanıt olarak iletilir."}</p></section>
  <section><h2>7. Ayıplı ürün</h2><p>Teslim aldığınız ürün hasarlı, bozuk veya siparişinizden farklıysa 6502 sayılı Kanun kapsamındaki seçimlik haklarınızı (ücretsiz değişim, onarım mümkün değilse bedel iadesi veya bedelden indirim) kullanabilirsiniz. Kargo paketinde hasar görürseniz teslim sırasında kargo görevlisine hasar tespit tutanağı düzenletmeniz önerilir.</p></section>
  <section><h2>8. Şikâyet ve itirazlar</h2><p>Şikâyetlerinizi öncelikle WhatsApp hattımıza iletebilirsiniz. Uyuşmazlık hâlinde, Ticaret Bakanlığı&apos;nca her yıl belirlenen parasal sınırlar dahilinde yerleşim yerinizdeki veya işlemi yaptığınız yerdeki Tüketici Hakem Heyeti&apos;ne, bu sınırların üzerindeki uyuşmazlıklarda Tüketici Mahkemesi&apos;ne başvurabilirsiniz. Başvurular e-Devlet üzerinden TÜBİS (Tüketici Bilgi Sistemi) ile de yapılabilir.</p></section>
  <section><h2>9. Kişisel veriler</h2><p>Sipariş için paylaştığınız bilgiler {sellerName(b)} tarafından <Link href="/kvkk-aydinlatma-metni">KVKK aydınlatma metni</Link>nde açıklandığı şekilde işlenir.</p></section>
 </LegalShell>;
}
