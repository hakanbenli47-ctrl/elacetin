import "server-only";
import { cache } from "react";
import { listProducts } from "./db";
import { getShopSettings } from "./shop-db";
import { campaignActive,defaultShopSettings } from "./shop";
import type { ShopSettings } from "./shop";
import { publicProducts } from "./public-products";
import { listReviews,summariesFor } from "./reviews";
import type { Product } from "./types";
import { discountedProductPrice,priceFor,undiscountedFiveKg,weightOptions } from "./pricing";

/** Ürün ve kategori sayfaları için tek istekte katalog, kampanya ve puan bilgisi (aynı istek içinde önbelleklenir). */
export const loadCatalog=cache(async()=>{
 const [products,shop,reviews]=await Promise.all([
  listProducts(false).then(publicProducts),
  getShopSettings().catch(():ShopSettings=>defaultShopSettings),
  listReviews(false).then(summariesFor).catch(()=>({} as Record<string,{count:number;average:number}>)),
 ]);
 return {products:products.filter(p=>p.active),shop,reviews};
});

export function campaignPercentFor(p:Product,shop:ShopSettings){
 return campaignActive(shop)&&shop.campaign.productIds.includes(p.id)?shop.campaign.percent:0;
}

/** Her gramaj için müşterinin ödeyeceği fiyat ve indirimsiz fiyat (ana sayfadaki hesapla aynı). */
export function priceTable(p:Product,campaignPercent:number){
 const prices:Record<string,number|null>={},originals:Record<string,number|null>={};
 for(const w of weightOptions){
  prices[w]=discountedProductPrice(p,w,campaignPercent);
  originals[w]=w==="5000"?undiscountedFiveKg(p):priceFor(p,w);
 }
 return {prices,originals};
}
