import { NextRequest, NextResponse } from "next/server";
import { customerFromRequest } from "@/lib/google";
import { listOrders, listProducts } from "@/lib/db";
import { getBusinessInfoSafe } from "@/lib/business-db";
import { paymentInfo } from "@/lib/business";
import type { OrderStatus,Product } from "@/lib/types";
export const runtime="nodejs";export const dynamic="force-dynamic";

/** Müşterinin yalnızca kendi Google hesabıyla verdiği siparişler (iptal edilenler hariç). */
const visible:OrderStatus[]=["whatsapp_bekleniyor","yeni","onaylandi","hazirlaniyor","kargoda","tamamlandi"];

export async function GET(request:NextRequest){
 const account=customerFromRequest(request);
 if(!account)return NextResponse.json({error:"Siparişlerinizi görmek için giriş yapın."},{status:401,headers:{"Cache-Control":"no-store"}});
 try{
  const [orders,products,business]=await Promise.all([listOrders(),listProducts(false).catch(():Product[]=>[]),getBusinessInfoSafe()]);
  const slugs=new Map<string,string>(products.map(p=>[p.id,p.slug] as [string,string]));
  const mine=orders.filter(o=>o.customerSub===account.sub&&visible.includes(o.status)).map(o=>({
   id:o.id,createdAt:o.createdAt,status:o.status,
   items:o.items.map(i=>({name:i.name,weight:i.weight,qty:i.qty,subtotal:i.subtotal,slug:slugs.get(i.productId)||""})),
   total:o.total,shippingFee:o.shippingFee??null,freeShipping:Boolean(o.freeShipping),
   discount:(o.packageDiscount||0)+(o.campaignDiscount||0)+(o.basketDiscount||0),
   carrier:o.carrier||"",trackingNo:o.trackingNo||"",
  }));
  return NextResponse.json({orders:mine,payment:paymentInfo(business)},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Siparişler yüklenemedi. Lütfen daha sonra tekrar deneyin."},{status:500,headers:{"Cache-Control":"no-store"}})}
}
