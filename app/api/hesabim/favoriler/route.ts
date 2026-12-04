import { NextRequest, NextResponse } from "next/server";
import { customerFromRequest } from "@/lib/google";
import { getFavorites,saveFavorites } from "@/lib/favorites";
import { productById } from "@/lib/db";
export const runtime="nodejs";export const dynamic="force-dynamic";
const noStore={"Cache-Control":"no-store"};

/** Oturum açmış müşterinin favori ürün kimlikleri. Her hesap yalnızca kendi listesini görür ve değiştirir. */
export async function GET(request:NextRequest){
 const account=customerFromRequest(request);
 if(!account)return NextResponse.json({error:"Favoriler için giriş yapın.",login:true},{status:401,headers:noStore});
 try{return NextResponse.json({ids:await getFavorites(account.sub)},{headers:noStore})}
 catch{return NextResponse.json({error:"Favoriler yüklenemedi."},{status:500,headers:noStore})}
}

export async function POST(request:NextRequest){
 const account=customerFromRequest(request);
 if(!account)return NextResponse.json({error:"Favorilere eklemek için giriş yapın.",login:true},{status:401,headers:noStore});
 const origin=request.headers.get("origin");
 if(origin&&origin!==request.nextUrl.origin)return NextResponse.json({error:"Geçersiz istek."},{status:403,headers:noStore});
 try{
  const data=await request.json() as {productId?:unknown;favorite?:unknown};
  if(typeof data.productId!=="string"||!/^[A-Za-z0-9_-]{1,90}$/.test(data.productId)||typeof data.favorite!=="boolean")return NextResponse.json({error:"Geçersiz istek."},{status:400,headers:noStore});
  const current=await getFavorites(account.sub);
  let next=current.filter(id=>id!==data.productId);
  if(data.favorite){
   const product=await productById(data.productId);
   if(!product||!product.active)return NextResponse.json({error:"Ürün bulunamadı."},{status:404,headers:noStore});
   next=[data.productId,...next];
  }
  return NextResponse.json({ids:await saveFavorites(account.sub,next)},{headers:noStore});
 }catch{return NextResponse.json({error:"Favori kaydedilemedi."},{status:500,headers:noStore})}
}
