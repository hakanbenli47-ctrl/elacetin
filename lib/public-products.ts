import "server-only";
import crypto from "node:crypto";
import type { Product } from "./types";
import { SITE_URL } from "./site";

/**
 * Yönetim panelinden yüklenen ürün fotoğrafları veritabanında "data:image/...;base64" metni olarak saklanır.
 * Ziyaretçilere giden yanıtlarda bu metinler, tarayıcı ve CDN tarafından önbelleğe alınabilen
 * /urun-gorsel/{id}/{sıra}?v={özet} adreslerine çevrilir. Yönetim paneli orijinal veriyi kullanmaya devam eder.
 */
const DATA_URL=/^data:image\/(png|jpeg|webp);base64,/;
function version(value:string){return crypto.createHash("sha1").update(value).digest("hex").slice(0,12)}
function imagePath(productId:string,index:number,value:string){
 if(!value||!DATA_URL.test(value))return value;
 return `/urun-gorsel/${encodeURIComponent(productId)}/${index}?v=${version(value)}`;
}
export function publicProduct(p:Product):Product{
 return {...p,image:imagePath(p.id,0,p.image),images:(p.images||[]).map((x,i)=>imagePath(p.id,i+1,x))};
}
export function publicProducts(list:Product[]):Product[]{return list.map(publicProduct)}

/** Yapılandırılmış veri ve paylaşım kartları için tam adres. */
export function absoluteImage(src:string){
 if(!src)return `${SITE_URL}/og-image.png`;
 if(/^https:\/\//.test(src))return src;
 if(src.startsWith("/"))return SITE_URL+src;
 return `${SITE_URL}/og-image.png`;
}

/** /urun-gorsel isteği için ürün görselini çözer. */
export function decodeProductImage(p:Product,index:number):{type:string;body:Buffer}|null{
 const value=index===0?p.image:(p.images||[])[index-1];
 if(!value)return null;
 const m=value.match(/^data:(image\/(?:png|jpeg|webp));base64,([a-zA-Z0-9+/=]+)$/);
 if(!m)return null;
 return {type:m[1],body:Buffer.from(m[2],"base64")};
}
