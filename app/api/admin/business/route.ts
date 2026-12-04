import { NextRequest,NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getBusinessInfo,saveBusinessInfo } from "@/lib/business-db";
import { validateBusinessInfo } from "@/lib/business";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 if(!isAdmin(request))return NextResponse.json({error:"Yetkisiz."},{status:401});
 try{return NextResponse.json({business:await getBusinessInfo()},{headers:{"Cache-Control":"no-store"}})}
 catch{return NextResponse.json({error:"İşletme bilgileri yüklenemedi."},{status:500})}
}
export async function PUT(request:NextRequest){
 if(!isAdmin(request))return NextResponse.json({error:"Yetkisiz."},{status:401});
 try{
  const business=validateBusinessInfo(await request.json());
  if(!business)return NextResponse.json({error:"Bilgileri kontrol edin: bağlantılar https:// ile başlamalı; e-posta, posta kodu ve IBAN (TR ile başlayan 26 karakter) geçerli olmalı."},{status:400});
  await saveBusinessInfo(business);
  return NextResponse.json({business},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"İşletme bilgileri kaydedilemedi."},{status:500})}
}
