import type { Category } from "./types";

export const categoryList:Category[]=["Kuruyemiş","Leblebi","Çekirdek","Kuru Meyve","Karışık"];

const slugs:Record<Category,string>={"Kuruyemiş":"kuruyemis","Leblebi":"leblebi","Çekirdek":"cekirdek","Kuru Meyve":"kuru-meyve","Karışık":"karisik"};

export function categorySlug(c:string):string{return slugs[c as Category]||"kuruyemis"}
export function categoryFromSlug(slug:string):Category|null{return (Object.keys(slugs) as Category[]).find(c=>slugs[c]===slug)||null}

/** Kategori sayfalarındaki başlık ve açıklamalar (Antalya odaklı arama sonuçları için). */
export const categoryCopy:Record<Category,{title:string;h1:string;description:string;intro:string}>={
 "Kuruyemiş":{title:"Antalya Kuruyemiş Çeşitleri",h1:"Kuruyemiş çeşitleri",description:"Antalya merkezli Benli Kuruyemiş'te Antep fıstığı, kaju, fındık, badem ve daha fazlası. 250 g'dan 5 kg'a paket seçin, WhatsApp ile sipariş verin.",intro:"Antep fıstığından kajuya, fındıktan bademe sevilen kuruyemiş çeşitlerimiz. Her ürünü 250 g, 500 g, 1 kg veya 5 kg paketle sipariş edebilirsiniz."},
 "Leblebi":{title:"Leblebi Çeşitleri | Antalya",h1:"Leblebi çeşitleri",description:"Sarı leblebi, beyaz leblebi ve çeşitli leblebi seçenekleri Benli Kuruyemiş'te. Antalya içi 24 saatte teslim, diğer illere PTT Kargo.",intro:"Çayın yanına çıtır bir mola için leblebi çeşitlerimiz. Gramajını seçin, siparişinizi WhatsApp ile tamamlayın; Antalya içinde 24 saatte kapınızda."},
 "Çekirdek":{title:"Çekirdek Çeşitleri | Antalya",h1:"Çekirdek çeşitleri",description:"Ay çekirdeği, kabak çekirdeği ve diğer çekirdek çeşitleri Benli Kuruyemiş'te. Antalya merkezli, WhatsApp ile kolay sipariş.",intro:"Sohbetlerin vazgeçilmezi çekirdek çeşitlerimiz. Dilediğiniz paket boyutunu seçip sepete ekleyin."},
 "Kuru Meyve":{title:"Kuru Meyve Çeşitleri | Antalya",h1:"Kuru meyve çeşitleri",description:"Kuru kayısı, kuru üzüm, hurma, incir ve daha fazla kuru meyve Benli Kuruyemiş'te. Antalya içi 24 saatte teslim.",intro:"Meyvenin doğal tadını taşıyan kuru meyve çeşitlerimiz. Kahvaltıya, atıştırmaya ve tatlılara."},
 "Karışık":{title:"Karışık Çerez ve Kuruyemiş | Antalya",h1:"Karışık çerez ve kuruyemiş",description:"Karışık çerez ve kuruyemiş paketleri Benli Kuruyemiş'te. Misafir sofraları ve film geceleri için; Antalya içi 24 saatte teslim.",intro:"Birden fazla lezzeti bir arada sevenler için karışık çerez ve kuruyemiş paketlerimiz."},
};
