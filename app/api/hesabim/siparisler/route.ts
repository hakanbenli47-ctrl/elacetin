import { NextRequest, NextResponse } from "next/server";
import { customerFromRequest } from "@/lib/google";
import { listOrders, listProducts } from "@/lib/db";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { paymentInfo } from "@/lib/business";
import type { OrderStatus,Product } from "@/lib/types";
import { listReviews } from "@/lib/reviews";
import type { Review } from "@/lib/reviews";
export const runtime="nodejs";export const dynamic="force-dynamic";

/** Müşterinin yalnızca kendi Google hesabıyla verdiği siparişler (iptal edilenler hariç). */
const visible:OrderStatus[]=["whatsapp_bekleniyor","yeni","onaylandi","hazirlaniyor","kargoda","tamamlandi"];

export async function GET(request:NextRequest){
 const account=customerFromRequest(request);
 if(!account)return NextResponse.json({error:"Siparişlerinizi görmek için giriş yapın."},{status:401,headers:{"Cache-Control":"no-store"}});
 try{
  const [orders,products,business,reviews]=await Promise.all([listOrders(),listProducts(false).catch(():Product[]=>[]),getBusinessInfoSafe(),listReviews(true).catch(():Review[]=>[])]);
  const byId=new Map<string,Product>(products.map(p=>[p.id,p] as [string,Product]));
  const myReviews=new Map<string,number>(reviews.filter(r=>r.customerSub===account.sub).map(r=>[r.productId,r.rating] as [string,number]));
  const mine=orders.filter(o=>o.customerSub===account.sub&&visible.includes(o.status)).map(o=>({
   id:o.id,createdAt:o.createdAt,status:o.status,
   items:o.items.map(i=>{const p=byId.get(i.productId);return {productId:i.productId,name:i.name,weight:i.weight,qty:i.qty,subtotal:i.subtotal,slug:p?.slug||"",available:Boolean(p&&p.active&&p.stock>0),stock:p?.stock??0,reviewed:myReviews.has(i.productId),myRating:myReviews.get(i.productId)??null}}),
   total:o.total,shippingFee:o.shippingFee??null,freeShipping:Boolean(o.freeShipping),
   discount:(o.packageDiscount||0)+(o.campaignDiscount||0)+(o.basketDiscount||0),
   carrier:o.carrier||"",trackingNo:o.trackingNo||"",
  }));
  return NextResponse.json({orders:mine,payment:paymentInfo(business)},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Siparişler yüklenemedi. Lütfen daha sonra tekrar deneyin."},{status:500,headers:{"Cache-Control":"no-store"}})}
}
