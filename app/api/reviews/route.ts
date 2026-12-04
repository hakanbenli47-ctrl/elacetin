import { NextRequest,NextResponse } from "next/server";
import { listOrders, listProducts } from "@/lib/db";
import { customerFromRequest } from "@/lib/google";
import { listReviews,saveReview,newReview,summariesFor } from "@/lib/reviews";
export const runtime="nodejs";export const dynamic="force-dynamic";
const attempts=new Map<string,{time:number;count:number}>();
export async function GET(req:NextRequest){
 try{
  const reviews=await listReviews(false);
  const productId=req.nextUrl.searchParams.get("productId")||"";
  // Hesap kimliği (customerSub) ziyaretçilere gönderilmez.
  const visible=productId?reviews.filter(r=>r.productId===productId).slice(0,100).map(({customerSub:_hidden,...r})=>r):[];
  return NextResponse.json({reviews:visible,summaries:summariesFor(reviews)},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Yorumlar yüklenemedi."},{status:500})}
}
export async function POST(req:NextRequest){
 try{
  const raw=await req.json() as Record<string,unknown>;
  if(raw.company)return NextResponse.json({ok:true});
  const productId=typeof raw.productId==="string"?raw.productId.trim():"";
  const name=typeof raw.name==="string"?raw.name.trim().replace(/\s+/g," "):"";
  const comment=typeof raw.text==="string"?raw.text.trim():"";
  const rating=Number(raw.rating);
  if(!productId||name.length<2||name.length>55||comment.length<15||comment.length>1000||!Number.isInteger(rating)||rating<1||rating>5)
   return NextResponse.json({error:"Ad (2-55 karakter), puan (1-5) ve yorum (15-1000 karakter) gerekli."},{status:400});
  const products=await listProducts(false);
  if(!products.some(p=>p.id===productId))return NextResponse.json({error:"Ürün bulunamadı."},{status:404});
  const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
  const key=ip+"|"+productId;
  const current=attempts.get(key);
  const now=Date.now();
  if(current&&now-current.time<3600000&&current.count>=2)return NextResponse.json({error:"Bu ürüne kısa sürede çok fazla yorum gönderdiniz. Daha sonra deneyin."},{status:429});
  if(attempts.size>6000){for(const [k,v] of attempts)if(now-v.time>3600000)attempts.delete(k)}
  const entry=current&&now-current.time<3600000?{time:current.time,count:current.count+1}:{time:now,count:1};
  attempts.set(key,entry);
  // Giriş yapmış müşteri: teslim edilmiş siparişinde bu ürün varsa "Doğrulanmış alıcı" olarak işaretlenir
  // ve aynı ürüne ikinci kez yorum yazarsa mevcut yorumu güncellenir.
  const account=customerFromRequest(req);
  if(account){
   const verified=(await listOrders()).some(o=>o.customerSub===account.sub&&o.status==="tamamlandi"&&o.items.some(i=>i.productId===productId));
   const existing=(await listReviews(true)).find(r=>r.customerSub===account.sub&&r.productId===productId);
   if(existing){
    const updated={...existing,name,rating,text:comment,verified:Boolean(existing.verified||verified),updatedAt:new Date().toISOString()};
    await saveReview(updated);
    const {customerSub:_u,...publicUpdated}=updated;
    return NextResponse.json({ok:true,message:"Değerlendirmeniz güncellendi.",review:publicUpdated},{status:200});
   }
   const review={...newReview(productId,name,rating,comment),customerSub:account.sub,verified};
   await saveReview(review);
   const {customerSub:_n,...publicReview}=review;
   return NextResponse.json({ok:true,message:"Yorumunuz yayımlandı.",review:publicReview},{status:201});
  }
  const review=newReview(productId,name,rating,comment);
  await saveReview(review);
  return NextResponse.json({ok:true,message:"Yorumunuz yayımlandı.",review},{status:201});
 }catch{return NextResponse.json({error:"Yorum kaydedilemedi."},{status:500})}
}
