import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { listOrders, ordersSince, productById, saveOrder, ephemeral } from "@/lib/db";
import type { Order } from "@/lib/types";
import { getShopSettings } from "@/lib/shop-db";
import { quoteCart } from "@/lib/shop";
import { weightOptions } from "@/lib/pricing";
import { reserveCartStock, StockUnavailable } from "@/lib/stock";
import { customerFromRequest, googleConfigured } from "@/lib/google";
export const runtime="nodejs";export const dynamic="force-dynamic";
const rate=new Map<string,{count:number;time:number}>();
export async function GET(request:NextRequest){
 if(!isAdmin(request))return NextResponse.json({error:"Yetkisiz."},{status:401});
 try{return NextResponse.json({orders:await listOrders(),ephemeral},{headers:{"Cache-Control":"no-store"}})}catch{return NextResponse.json({error:"Siparişler yüklenemedi."},{status:500})}
}
export async function POST(request:NextRequest){
 const ip=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";const now=Date.now();
 const prev=rate.get(ip);const curr=prev&&now-prev.time<3600000?prev:{count:0,time:now};
 if(curr.count>=12)return NextResponse.json({error:"Çok sık sipariş talebi gönderildi."},{status:429});
 // Google girişi ayarlıysa sipariş yalnızca oturum açmış müşteriden alınır ve müşterinin hesabına bağlanır.
 const account=customerFromRequest(request);
 if(googleConfigured&&!account)return NextResponse.json({error:"Siparişi tamamlamak için Google hesabınızla giriş yapın.",login:true},{status:401});
 try{
 const data=await request.json() as {name?:unknown;phone?:unknown;email?:unknown;address?:unknown;note?:unknown;items?:unknown;payment?:unknown;couponCode?:unknown;legalAccepted?:unknown};
 if(data.legalAccepted!==true)return NextResponse.json({error:"Devam etmek için ön bilgilendirme formunu ve mesafeli satış sözleşmesini onaylayın."},{status:400});
 const str=(v:unknown,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
 const name=str(data.name,90);const phone=str(data.phone,30);const email=str(data.email,140);const address=str(data.address,500);const note=str(data.note,400);const payment=str(data.payment,50);
 if(name.length<2||!/^[+0-9\s()-]{10,20}$/.test(phone)||!Array.isArray(data.items)||data.items.length<1||data.items.length>35)return NextResponse.json({error:"Ad, telefon ve sepet bilgilerini kontrol edin."},{status:400});
 // Kalıcı sınır: Vercel'de bellek her sunucuda ayrı olduğundan aynı telefonla saatlik talep sayısı veritabanından kontrol edilir.
 const phoneDigits=phone.replace(/\D/g,"").slice(-10);
 try{
  const recent=await ordersSince(new Date(now-3600000).toISOString());
  if(recent.filter(o=>typeof o.phone==="string"&&o.phone.replace(/\D/g,"").slice(-10)===phoneDigits).length>=5)return NextResponse.json({error:"Bu telefon numarasıyla son bir saatte çok fazla sipariş talebi oluşturuldu. Lütfen WhatsApp hattımızdan bize yazın."},{status:429});
 }catch{/* Sınır kontrolü okunamazsa sipariş akışı engellenmez. */}
 const lines:{productId:string;weight:string;qty:number}[]=[];
 const selectedProducts=new Map<string,Awaited<ReturnType<typeof productById>>>(); 
 for(const raw of data.items){
 if(!raw||typeof raw!=="object")return NextResponse.json({error:"Geçersiz sepet."},{status:400});
 const line=raw as {productId?:unknown;weight?:unknown;qty?:unknown};
 if(typeof line.productId!=="string"||!weightOptions.includes(String(line.weight) as typeof weightOptions[number])||!Number.isInteger(line.qty)||Number(line.qty)<1||Number(line.qty)>99)return NextResponse.json({error:"Gramaj veya adet geçersiz."},{status:400});
 let product=selectedProducts.get(line.productId);
 if(!product){product=await productById(line.productId);selectedProducts.set(line.productId,product)}
 if(!product||!product.active)return NextResponse.json({error:"Sepette bulunamayan veya satış dışı ürün var."},{status:400});
 const nextCount=lines.filter(x=>x.productId===line.productId).reduce((n,x)=>n+x.qty,0)+Number(line.qty);
 if(product.stock<nextCount)return NextResponse.json({error:product.name+" için yeterli stok yok."},{status:400});
 lines.push({productId:line.productId,weight:String(line.weight),qty:Number(line.qty)});
 }
 const settings=await getShopSettings();
 const couponCode=str(data.couponCode,25).toLocaleUpperCase("tr-TR");
 const quote=quoteCart(lines,[...selectedProducts.values()].filter((p):p is NonNullable<typeof p>=>p!==null),settings,couponCode);
 if(quote.total===null)return NextResponse.json({error:"Sepetteki ürünlerin fiyatları henüz belirlenmedi."},{status:400});
 // Stok, aynı ürüne ait farklı gramajlar dahil toplanarak sunucuda yeniden kontrol edilir.
 // Başarılı sipariş talebinde paket adedi düşülür; çakışan stok güncellemeleri reddedilir.
 const reservation=await reserveCartStock(lines);
 let finalQuote=quote;
 let savedOrderId="";
 try{
  finalQuote=quoteCart(lines,reservation.products,settings,couponCode);
  if(finalQuote.total===null)throw new StockUnavailable("Sepetteki ürünün satış fiyatı güncellendi. Lütfen sepetinizi kontrol edin.");
 const order:Order={id:"BN-"+crypto.randomUUID().slice(0,8).toUpperCase(),createdAt:new Date().toISOString(),name,phone,email,address,note,status:"whatsapp_bekleniyor",items:finalQuote.items,total:finalQuote.total,subtotal:finalQuote.subtotal,originalSubtotal:finalQuote.originalSubtotal,packageDiscount:finalQuote.packageDiscount,campaignDiscount:finalQuote.campaignDiscount,basketDiscount:finalQuote.basketDiscount,discountReason:finalQuote.discountReason,shippingFee:finalQuote.shippingFee,freeShipping:finalQuote.freeShipping,couponCode:quote.couponApplied?couponCode:"",carrier:"PTT Kargo",trackingNo:"",payment:payment||"WhatsApp ile görüşülecek",source:"web",stockReserved:true,legalAcceptedAt:new Date().toISOString(),...(account?{customerSub:account.sub,customerEmail:account.email}:{})};
  await saveOrder(order);
  savedOrderId=order.id;
 }catch(e){
  // Sipariş yazılamadıysa ayrılan paketleri geri stokla.
  try{await reservation.release()}catch{return NextResponse.json({error:"Sipariş kaydedilemedi. Stok kontrolü için mağazayla iletişime geçin."},{status:500})}
  throw e;
 }
 curr.count++;rate.set(ip,curr);
 return NextResponse.json({orderId:savedOrderId,quote:finalQuote,ephemeral},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch(e){
  if(e instanceof StockUnavailable)return NextResponse.json({error:e.message},{status:409,headers:{"Cache-Control":"no-store"}});
  return NextResponse.json({error:"Talep oluşturulamadı. Daha sonra tekrar deneyin."},{status:500});
 }
}
