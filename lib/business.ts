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
};

export const BRAND="Benli Kuruyemiş";
export const WHATSAPP_NUMBER="905515550302";
export const WHATSAPP_DISPLAY="0551 555 03 02";

export const defaultBusinessInfo:BusinessInfo={
 legalName:"",address:"",district:"",city:"Antalya",postalCode:"",
 phone:WHATSAPP_DISPLAY,email:"",workingHours:"",mapsUrl:"",instagram:"",
 taxOffice:"",taxNumber:"",mersisNo:"",etbisNo:"",kepAddress:"",
 paymentMethods:"",deliveryTime:""
};

const limits:Record<keyof BusinessInfo,number>={
 legalName:160,address:300,district:60,city:60,postalCode:10,phone:30,email:120,workingHours:160,mapsUrl:500,instagram:200,
 taxOffice:80,taxNumber:20,mersisNo:30,etbisNo:60,kepAddress:120,paymentMethods:300,deliveryTime:300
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
 return out;
}

/** Telefonu "+90..." biçimine çevirir (tel: bağlantıları ve yapılandırılmış veri için). */
export function phoneHref(phone:string){const d=phone.replace(/\D/g,"").slice(-10);return d.length===10?"+90"+d:"+"+WHATSAPP_NUMBER}

export function fullAddress(b:BusinessInfo){return [b.address,[b.postalCode,b.district].filter(Boolean).join(" "),b.city].filter(Boolean).join(", ")}

export function sellerName(b:BusinessInfo){return b.legalName||BRAND}

/** Yasal metinler için eksik alanlar (yönetim panelinde uyarı olarak gösterilir). */
export function missingLegalFields(b:BusinessInfo):string[]{
 const m:string[]=[];
 if(!b.legalName)m.push("Resmî unvan");
 if(!b.address)m.push("Açık adres");
 if(!b.district)m.push("İlçe");
 if(!b.email)m.push("E-posta");
 if(!b.taxOffice||!b.taxNumber)m.push("Vergi dairesi ve numarası");
 if(!b.paymentMethods)m.push("Ödeme yöntemleri");
 if(!b.deliveryTime)m.push("Kargoya teslim süresi");
 return m;
}
