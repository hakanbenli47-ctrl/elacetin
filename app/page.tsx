import HomeClient from "./HomeClient";
import { listProducts } from "@/lib/db";
import { getShopSettings } from "@/lib/shop-db";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { publicShopSettings } from "@/lib/shop";
import { publicProducts } from "@/lib/public-products";
import JsonLd,{ storeSchema } from "@/components/JsonLd";
export const dynamic="force-dynamic";

/**
 * Ana sayfa ürünleri ve mağaza ayarlarını sunucuda hazırlar; böylece Google ve ziyaretçiler ürünleri
 * sayfa açılır açılmaz görür. Veritabanına ulaşılamazsa sayfa eskisi gibi verileri tarayıcıda yükler.
 */
export default async function Page(){
 const [products,shop,business]=await Promise.all([
  listProducts(false).then(publicProducts).catch(()=>undefined),
  getShopSettings().then(publicShopSettings).catch(()=>undefined),
  getBusinessInfoSafe(),
 ]);
 return <><JsonLd data={storeSchema(business)}/><HomeClient initialProducts={products} initialShop={shop} business={business}/></>;
}
