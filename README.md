# Benli Kuruyemiş

Mobil uyumlu, geniş ekranlı kuruyemiş mağazası; Google ile müşteri oturumu, WhatsApp sipariş talebi, ürün yönetimi, yönetim paneli, sipariş takibi.

Canlı adres: **https://www.benlikuruyemis.com.tr**

## Veri depolama (Supabase)

Canlı sitede ürünler, siparişler, ayarlar, yorumlar ve analitik kayıtları **Supabase** üzerinde kalıcı olarak saklanır. Bunun için Vercel'de `SUPABASE_SECRET_KEY` ortam değişkeni tanımlı olmalı ve `supabase/benli-schema.sql` ile `supabase/benli-analytics.sql` dosyaları Supabase SQL Editor'da bir kez çalıştırılmış olmalıdır. `SUPABASE_SECRET_KEY` tanımlı değilse uygulama yerel **SQLite** veritabanına (`.data/benli.sqlite`) döner; bu mod yalnızca yerel geliştirme içindir, Vercel'de kalıcı değildir.

WhatsApp hattı: **0551 555 03 02**. Sipariş talebi önceden kaydedilir ve müşterinin WhatsApp uygulamasına ön-doldurulmuş sipariş metni açılır; **müşterinin mesajı göndermesi gerekir**. WhatsApp üzerinden kesinleşmiş sipariş otomatik olarak tespit edilmez.

## Yerelde çalıştırma

Node.js 24 önerilir.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Site: `http://localhost:3000` • Yönetim: `http://localhost:3000/admin` • Müşteri girişi: `http://localhost:3000/giris`.

Yerel demo admin kullanıcı adı `benli kuruyemiş`, şifre `123456`; canlı sunucuda bu bilgileri doğrudan koda yazmak yerine `ADMIN_USERNAME`, `ADMIN_PASSWORD` ve güçlü `AUTH_SECRET` ortam değişkenleri olarak tanımlayın. 123456 tahmin edilebilir ve **kalıcı kullanım için güvenli değildir**. Admin oturumu sunucu imzalı HttpOnly çerezle korunur.

## Google ile giriş

Google girişi ayarlıysa (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`) **sipariş vermek için Google ile giriş zorunludur**; siparişler müşterinin Google hesabına bağlanır ve müşteri `/giris` sayfasında "Siparişlerim" ve "Tamamlanan siparişler" sekmelerinde kendi siparişlerini görür. Google geri dönüş adresi sitenin açıldığı alan adına göre otomatik üretilir; `GOOGLE_REDIRECT_URI` yalnızca aynı alan adını gösteriyorsa kullanılır. Giriş hatalarında `/giris?error=...&detay=...` ile nedeni gösterilir ve ayrıntı Vercel loglarına `[google-login]` önekiyle yazılır.

Google Cloud Console'da **OAuth istemci kimliği** (web uygulaması) oluşturun. `GOOGLE_CLIENT_ID` ve `GOOGLE_CLIENT_SECRET` ekleyin; izinli yönlendirme adreslerine `https://www.benlikuruyemis.com.tr/api/google/callback` ve yerel test için `http://localhost:3000/api/google/callback` adreslerini tanımlayın. OAuth kimlik doğrulaması gerçek Google imzalı kimlik tokenı üzerinden yapılır. Anahtarlar girilene kadar Google giriş butonu devre dışıdır.

## Sayfalar

- `/` ana sayfa (ürünler sunucuda hazırlanır), `/sepet`, `/giris`
- `/urun/[ürün-kısa-adı]` ürün sayfaları, `/kategori/[kategori]` kategori sayfaları (kuruyemis, leblebi, cekirdek, kuru-meyve, karisik)
- `/iletisim`, `/on-bilgilendirme-formu`, `/mesafeli-satis-sozlesmesi`, `/iade-ve-cayma`, `/kvkk-aydinlatma-metni`, `/cerez-politikasi`
- `/sitemap.xml` (ürün ve kategori sayfaları otomatik eklenir), `/robots.txt`
- `/urun-gorsel/[ürün-id]/[sıra]` yönetim panelinden yüklenen ürün fotoğraflarını önbelleğe alınabilir şekilde sunar

Yasal sayfalardaki satıcı bilgileri (unvan, adres, vergi bilgileri, ödeme yöntemleri, kargo süresi) **Yönetim → Ayarlar → İşletme bilgileri** bölümünden girilir. Yasal metinler genel şablondur; yayına almadan önce bir avukat veya mali müşavirle kontrol edilmesi önerilir.

## Yönetim paneli analizleri

- **Satış Analizi:** satış cirosu, ortalama sepet, satılan kg/paket, ürün bazında görüntülenme → sepete ekleme → talep → satış, çok bakılıp satılmayan ve hiç satılmayan ürünler, gramaj ve kategori dağılımı, kupon/kampanya etkisi, tekrar alan müşteriler, CSV dışa aktarma. Satış sayılan durumlar: Onaylandı, Hazırlanıyor, Kargoda, Tamamlandı.
- **Yarım kalan talepler:** 48 saatten uzun süredir "WhatsApp bekleniyor" durumundaki talepler listelenir; tek tıkla iptal edilip ayrılan stok geri eklenebilir.
- **Ziyaretçi Analizi:** yalnızca çerez iznini kabul eden ziyaretçiler ölçülür.

## Ürün yönetimi

Yönetim panelinde ürün ekleme/düzenleme/silme, kategori, 250/500/1000 g fiyatları, stok, görsel URL'si veya küçük görsel yükleme, açıklama, içerik/alerjen alanı ve aktif/öne çıkar ayarı vardır. İlk ürünler örnek vitrindir; fiyatları bilerek boş bırakılmıştır. Yalnızca doğrulanmış ürün ve alerjen bilgileri yayımlayın.

## Sipariş takibi

Sepette gramaj/adet ve mevcutsa ürün toplamı görünür. Müşteri ad-soyad ve telefonunu girip WhatsApp'a yönlendirilir. Yönetimde talep numarası, müşteri, durum, kargo firması/takip numarası ve CSV dışa aktarma yer alır. Kargo bedeli fiyata dahil değildir; satıcı teyit eder. Ödeme entegrasyonu **yoktur**.

## Yayın öncesi kontrol

Mevcut ürün fotoğrafları temsilîdir. Ürün fiyatları, gerçek görselleri, içerikler, alerjenler, iade/mesafeli satış koşulları, ETBİS/gıda bilgilendirmeleri ve gerçek işletme iletişim/adres bilgilerini tamamlayın. Google ile giriş için OAuth bilgilerini bağlayın. Kalıcı veri depolaması olmadan üretim sipariş süreçlerini kullanmayın.

## Girişler çalışmıyorsa

Vercel → elacetin → Settings → Environment Variables → **Production** içinde aşağıdaki değişkenler eksiksiz bulunmalı; ardından Production yeniden dağıtılmalı.

- Yönetici: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `AUTH_SECRET`. Kullanıcı adı `benli kuruyemiş` olarak seçilebilir. Canlı yönetici hesabında **123456 kullanmayın**; bunun yerine uzun, benzersiz bir parola belirleyin. `AUTH_SECRET` için de rastgele üretilmiş en az 32 karakter kullanın.
- Google: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, aynı `AUTH_SECRET`. Google Cloud → OAuth Clients → Web Application. Allowed JavaScript origin: `https://www.benlikuruyemis.com.tr`. Authorized redirect URI: `https://www.benlikuruyemis.com.tr/api/google/callback`. İsterseniz `GOOGLE_REDIRECT_URI` değişkenini aynı callback adresiyle tanımlayın.

Google kimliği için OAuth consent screen düzgün yapılandırılmalı ve test aşamasındaki uygulamada kullanıcı e-postası test kullanıcıları listesine eklenmeli. Google Client Secret ve gerçek admin şifresini GitHub'a commit etmeyin.

## Çerez izni ve ziyaretçi analizi

- Yeni ziyaretçilere eşit görünürlükte **Kabul et / Reddet / Tercihler** sunulur. Analitik varsayılan olarak **kapalıdır**. Rıza olmadan ürün/giriş davranışı izlenmez.
- Yalnızca rıza veren ziyaretçilerde sayfa ve ürün görüntüleme, isimlendirilmiş menü/buton tıklamaları, anonim aktif süre (görünür ve 60 saniye içindeki etkileşim), sepete ekleme, sipariş adımları ölçülür. Form içeriği, Google e-postası, telefon, IP adresi, arama sözcükleri analitik tablosuna eklenmez.
- Çerez tercihi sayfanın sol altındaki **Çerez ayarları** düğmesiyle geri alınabilir. Ziyaretçi kimliğine ait olayların kaldırılması istenir.
- Yönetimde **Ziyaretçi Analizi** sayfası 7/30/90 günlük istatistik ve anonimize hareketleri gösterir.
- /cerez-politikasi sayfasındaki taslak bilgilendirme işletmenin resmî unvanı, adresi, hizmet sağlayıcıları ve KVKK değerlendirmesiyle tamamlanmalıdır.
- Analitik kayıtları Supabase'deki `benli_analytics_events` tablosunda 90 gün saklanır (`SUPABASE_SECRET_KEY` tanımlı değilse yerel SQLite kullanılır ve Vercel'de kalıcı değildir). İzleme altyapısı birinci taraf olup üçüncü taraf reklam izleme kodu içermez.
