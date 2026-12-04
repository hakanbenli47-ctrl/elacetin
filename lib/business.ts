/** İşletme bilgileri: yönetim panelinden düzenlenir; iletişim, yasal sayfalar ve SEO bu bilgileri kullanır. */
export type BusinessInfo={
 legalName:string;      // Resmî unvan (ör. "Ad Soyad - Benli Kuruyemiş" veya şirket unvanı)
 address:string;        // Açık adres (mahalle, cadde/sokak, no)
 district:string;       // İlçe
 city:string;           // İl
 postalCode:string;
 phone:string;          // Görünen telefon
 email:string;
 workingHours:string;   // Ör. "Pazartesi–Cumartesi 09:00–20:00"
 mapsUrl:string;        // Google Haritalar bağlantısı
 instagram:string;      // Instagram profil bağlantısı
 taxOffice:string;      // Vergi dairesi
 taxNumber:string;      // Vergi / T.C. kimlik no
 mersisNo:string;
 etbisNo:string;
 kepAddress:string;
 paymentMethods:string; // Ör. "Havale/EFT, kapıda nakit ödeme"
 deliveryTime:string;   // Ör. "Onaylanan siparişler 1–3 iş günü içinde kargoya verilir."
 bankName:string;       // Havale/EFT için banka adı
 accountHolder:string;  // Hesap sahibi (alıcı adı)
 iban:string;           // TR ile başlayan 26 karakterlik IBAN (boşluksuz saklanır)
};

export const BRAND="Benli Kuruyemiş";
export const WHATSAPP_NUMBER="905515550302";
export const WHATSAPP_DISPLAY="0551 555 03 02";

export const defaultBusinessInfo:BusinessInfo={
 legalName:"",address:"",district:"",city:"Antalya",postalCode:"",
 phone:WHATSAPP_DISPLAY,email:"",workingHours:"",mapsUrl:"",instagram:"",
 taxOffice:"",taxNumber:"",mersisNo:"",etbisNo:"",kepAddress:"",
 paymentMethods:"",deliveryTime:"",bankName:"",accountHolder:"",iban:""
};

const limits:Record<keyof BusinessInfo,number>={
 legalName:160,address:300,district:60,city:60,postalCode:10,phone:30,email:120,workingHours:160,mapsUrl:500,instagram:200,
 taxOffice:80,taxNumber:20,mersisNo:30,etbisNo:60,kepAddress:120,paymentMethods:300,deliveryTime:300,bankName:80,accountHolder:120,iban:40
};

export function validateBusinessInfo(raw:unknown):BusinessInfo|null{
 if(!raw||typeof raw!=="object")return null;
 const v=raw as Record<string,unknown>;
 const out={...defaultBusinessInfo};
 for(const key of Object.keys(limits) as (keyof BusinessInfo)[]){
  const value=v[key];
  if(value===undefined)continue;
  if(typeof value!=="string")return null;
  out[key]=value.replace(/\s+/g," ").trim().slice(0,limits[key]);
 }
 if(!out.city)out.city="Antalya";
 if(!out.phone)out.phone=WHATSAPP_DISPLAY;
 for(const key of ["mapsUrl","instagram"] as const)if(out[key]&&!/^https:\/\/[^\s]+$/i.test(out[key]))return null;
 if(out.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email))return null;
 if(out.postalCode&&!/^[0-9]{5}$/.test(out.postalCode))return null;
 out.iban=out.iban.replace(/\s+/g,"").toUpperCase();
 if(out.iban&&!validIban(out.iban))return null;
 return out;
}

/** Telefonu "+90..." biçimine çevirir (tel: bağlantıları ve yapılandırılmış veri için). */
export function phoneHref(phone:string){const d=phone.replace(/\D/g,"").slice(-10);return d.length===10?"+90"+d:"+"+WHATSAPP_NUMBER}

export function fullAddress(b:BusinessInfo){return [b.address,[b.postalCode,b.district].filter(Boolean).join(" "),b.city].filter(Boolean).join(", ")}

export function sellerName(b:BusinessInfo){return b.legalName||BRAND}

/** TR IBAN kontrolü (uzunluk ve ISO 7064 mod-97 sağlama). */
export function validIban(raw:string):boolean{
 const iban=raw.replace(/\s+/g,"").toUpperCase();
 if(!/^TR[0-9]{24}$/.test(iban))return false;
 const moved=iban.slice(4)+iban.slice(0,4);
 const digits=moved.replace(/[A-Z]/g,ch=>String(ch.charCodeAt(0)-55));
 let rest=0;for(const d of digits)rest=(rest*10+Number(d))%97;
 return rest===1;
}
/** IBAN'ı 4'erli gruplar hâlinde gösterir. */
export function formatIban(iban:string){return iban.replace(/\s+/g,"").replace(/(.{4})/g,"$1 ").trim()}
/** Ödeme yöntemleri metni: girilmemişse ve IBAN varsa "Havale/EFT" kabul edilir. */
export function paymentText(b:BusinessInfo):string{return b.paymentMethods||(b.iban?"Havale/EFT":"")}
/** Ziyaretçiye gösterilebilecek ödeme bilgileri (vergi no vb. hariç). */
export type PaymentInfo={bankName:string;accountHolder:string;iban:string;methods:string};
export function paymentInfo(b:BusinessInfo):PaymentInfo{return {bankName:b.bankName,accountHolder:b.accountHolder||b.legalName,iban:b.iban,methods:paymentText(b)}}

/** Yasal metinler için eksik alanlar (yönetim panelinde uyarı olarak gösterilir). */
export function missingLegalFields(b:BusinessInfo):string[]{
 const m:string[]=[];
 if(!b.legalName)m.push("Resmî unvan");
 if(!b.address)m.push("Açık adres");
 if(!b.district)m.push("İlçe");
 if(!b.email)m.push("E-posta");
 if(!b.taxOffice||!b.taxNumber)m.push("Vergi dairesi ve numarası");
 if(!b.paymentMethods&&!b.iban)m.push("Ödeme yöntemleri veya IBAN");
 if(!b.deliveryTime)m.push("Kargoya teslim süresi");
 return m;
}
