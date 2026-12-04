import { NextRequest, NextResponse } from "next/server";
import { productById } from "@/lib/db";
import { decodeProductImage } from "@/lib/public-products";
export const runtime="nodejs";export const dynamic="force-dynamic";

export async function GET(request:NextRequest,ctx:{params:Promise<{id:string;index:string}>}){
 const {id,index}=await ctx.params;
 const n=Number(index);
 if(!/^[A-Za-z0-9_-]{1,90}$/.test(id)||!Number.isInteger(n)||n<0||n>10)return new NextResponse(null,{status:404});
 try{
  const product=await productById(id);
  if(!product||!product.active)return new NextResponse(null,{status:404});
  const image=decodeProductImage(product,n);
  if(!image)return new NextResponse(null,{status:404});
  // Adres ?v= ile görselin içeriğine bağlı olduğundan uzun süre önbelleğe alınabilir.
  const cache=request.nextUrl.searchParams.get("v")?"public, max-age=31536000, s-maxage=31536000, immutable":"public, max-age=300, s-maxage=3600";
  return new NextResponse(new Uint8Array(image.body),{headers:{"Content-Type":image.type,"Cache-Control":cache,"Content-Length":String(image.body.length)}});
 }catch{return new NextResponse(null,{status:503})}
}
