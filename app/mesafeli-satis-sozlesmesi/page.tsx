import type { Metadata } from "next";
import Link from "next/link";
import LegalShell,{ SellerInfo } from "@/components/LegalShell";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { fullAddress } from "@/lib/business";
export const dynamic="force-dynamic";

export const metadata:Metadata={
 title:"Mesafeli Satış Sözleşmesi | Benli Kuruyemiş",
 description:"Benli Kuruyemiş mesafeli satış sözleşmesi: taraflar, sözleşmenin konusu, sipariş, ödeme, teslimat, cayma hakkı ve uyuşmazlıklar.",
 alternates:{canonical:"/mesafeli-satis-sozlesmesi"},
};

export default async function DistanceSalesPage(){
 const b=await getBusinessInfoSafe();
 return <LegalShell eyebrow="MESAFELİ SATIŞ" title="Mesafeli satış sözleşmesi">
  <section><h2>Madde 1 – Taraflar</h2><p><strong>SATICI:</strong></p><SellerInfo b={b}/><p><strong>ALICI:</strong> Sipariş formunda adı soyadı, telefon numarası, e-posta ve teslimat adresi bilgilerini paylaşarak sipariş talebi oluşturan kişidir. Alıcı bilgileri sipariş kaydında ve WhatsApp teyit mesajında yer alır.</p></section>
  <section><h2>Madde 2 – Konu</h2><p>Bu sözleşmenin konusu, Alıcı&apos;nın <strong>www.benlikuruyemis.com.tr</strong> internet sitesi üzerinden talep ettiği ve Satıcı&apos;nın WhatsApp üzerinden teyit ettiği ürünlerin satışı ve teslimine ilişkin olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri uyarınca tarafların hak ve yükümlülüklerinin belirlenmesidir.</p></section>
  <section><h2>Madde 3 – Ürün, fiyat ve ödeme</h2><p>Ürünlerin adı, gramajı, adedi, birim fiyatı, varsa indirimleri, kargo ücreti ve vergiler dahil toplam tutarı sipariş özetinde ve Alıcı&apos;nın WhatsApp üzerinden gönderdiği sipariş mesajında belirtilir. Sipariş özeti bu sözleşmenin ayrılmaz parçasıdır.</p><p>Sitede online ödeme alınmaz. {b.paymentMethods?<>Ödeme, <strong>{b.paymentMethods}</strong> yöntemlerinden biriyle yapılır.</>:"Ödeme yöntemi sipariş teyidi sırasında taraflarca belirlenir."} Satıcı, teyit ettiği fiyatı sonradan Alıcı aleyhine değiştiremez.</p></section>
  <section><h2>Madde 4 – Sözleşmenin kurulması</h2><p>Alıcı&apos;nın sitede oluşturduğu kayıt bir sipariş talebidir. Sözleşme, Alıcı&apos;nın ön bilgilendirme formunu ve bu sözleşmeyi onaylayarak WhatsApp sipariş mesajını göndermesi ve Satıcı&apos;nın siparişi WhatsApp üzerinden teyit etmesiyle kurulur. Stokta bulunmayan veya teyit edilemeyen siparişler için Satıcı, Alıcı&apos;yı bilgilendirir ve varsa alınan ödemeyi en geç 14 gün içinde iade eder.</p></section>
  <section><h2>Madde 5 – Teslimat</h2><p>Antalya il sınırları içindeki siparişler, sipariş teyidinden itibaren 24 saat içinde Satıcı&apos;nın kendi servisiyle Alıcı&apos;nın belirttiği adrese teslim edilir. Diğer illere ürünler PTT Kargo ile gönderilir. {b.deliveryTime||"Teyit edilen siparişler mümkün olan en kısa sürede kargoya verilir."} Teslimat, sözleşmenin kurulmasından itibaren en geç 30 gün içinde yapılır. Kargo ücreti sipariş özetinde gösterildiği şekilde Alıcı&apos;ya aittir; ücretsiz kargo uygulanan siparişlerde Satıcı tarafından karşılanır. Ürün, Alıcı&apos;ya veya kargo firmasına teslim edilinceye kadar Satıcı&apos;nın sorumluluğundadır.</p></section>
  <section><h2>Madde 6 – Cayma hakkı</h2><p>Alıcı, ambalajı açılmamış, kullanılmamış ve tekrar satılabilir durumdaki ürünler için teslim tarihinden itibaren 14 gün içinde gerekçe göstermeksizin ve cezai şart ödemeksizin cayma hakkına sahiptir. Cayma bildirimi bu süre içinde Satıcı&apos;ya WhatsApp{b.email?" veya e-posta":""} yoluyla yazılı olarak yapılır. Alıcı, cayma bildiriminden itibaren 10 gün içinde ürünü {fullAddress(b)?<strong>{fullAddress(b)}</strong>:"Satıcı'nın bildireceği iade adresine"} geri gönderir. Satıcı, cayma bildiriminin kendisine ulaştığı tarihten itibaren 14 gün içinde teslimat masrafları dahil tahsil edilen tüm bedelleri, ödemede kullanılan yönteme uygun şekilde iade eder.</p><p>Mesafeli Sözleşmeler Yönetmeliği&apos;nin 15. maddesi uyarınca; çabuk bozulabilen veya son kullanma tarihi geçebilecek ürünlerde ve tesliminden sonra ambalajı, bandı, mührü veya paketi açılmış olup iadesi sağlık ve hijyen açısından uygun olmayan ürünlerde cayma hakkı kullanılamaz. Ayrıntılar <Link href="/iade-ve-cayma">İade ve cayma koşulları</Link> sayfasındadır.</p></section>
  <section><h2>Madde 7 – Ayıplı ürün</h2><p>Teslim edilen ürünün ayıplı olması hâlinde Alıcı, 6502 sayılı Kanun&apos;un 11. maddesindeki seçimlik haklarını kullanabilir: sözleşmeden dönme, bedelden indirim, ücretsiz onarım veya ayıpsız misli ile değiştirme. Ayıplı ürünün iade kargo masrafı Satıcı&apos;ya aittir.</p></section>
  <section><h2>Madde 8 – Kişisel veriler</h2><p>Alıcı&apos;nın kişisel verileri <Link href="/kvkk-aydinlatma-metni">KVKK aydınlatma metni</Link>nde belirtilen amaçlarla ve 6698 sayılı Kanun&apos;a uygun olarak işlenir.</p></section>
  <section><h2>Madde 9 – Uyuşmazlıkların çözümü</h2><p>Bu sözleşmeden doğan uyuşmazlıklarda, Ticaret Bakanlığı&apos;nca ilan edilen parasal sınırlar dahilinde Alıcı&apos;nın yerleşim yerindeki veya işlemin yapıldığı yerdeki Tüketici Hakem Heyetleri, bu sınırları aşan uyuşmazlıklarda Tüketici Mahkemeleri yetkilidir.</p></section>
  <section><h2>Madde 10 – Yürürlük</h2><p>Alıcı, sipariş formundaki onay kutusunu işaretlediğinde ön bilgilendirme formunu ve bu sözleşmenin tüm koşullarını okuduğunu ve kabul ettiğini beyan eder. Sözleşme, Madde 4&apos;te belirtildiği şekilde siparişin Satıcı tarafından teyit edilmesiyle yürürlüğe girer.</p></section>
 </LegalShell>;
}
