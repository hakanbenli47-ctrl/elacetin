import "server-only";
import { defaultBusinessInfo,validateBusinessInfo } from "./business";
import type { BusinessInfo } from "./business";
import { getDb } from "./db";
import { dbRequest,isPersistent } from "./persistence";

export async function getBusinessInfo():Promise<BusinessInfo>{
 if(isPersistent){
  const rows=await dbRequest<{value:unknown}[]>("benli_config?key=eq.business&select=value&limit=1");
  return rows[0]?validateBusinessInfo(rows[0].value)||defaultBusinessInfo:defaultBusinessInfo;
 }
 const db=getDb();
 db.exec("CREATE TABLE IF NOT EXISTS shop_config (id TEXT PRIMARY KEY,value TEXT NOT NULL)");
 const row=db.prepare("SELECT value FROM shop_config WHERE id='business'").get() as {value:string}|undefined;
 return row?validateBusinessInfo(JSON.parse(row.value))||defaultBusinessInfo:defaultBusinessInfo;
}

/** Sayfalar için: veritabanı geçici olarak erişilemezse varsayılan bilgilerle devam eder. */
export async function getBusinessInfoSafe():Promise<BusinessInfo>{
 try{return await getBusinessInfo()}catch{return defaultBusinessInfo}
}

export async function saveBusinessInfo(info:BusinessInfo):Promise<void>{
 if(isPersistent){
  await dbRequest("benli_config?on_conflict=key",{method:"POST",prefer:"resolution=merge-duplicates",body:[{key:"business",value:info}]});return;
 }
 const db=getDb();
 db.exec("CREATE TABLE IF NOT EXISTS shop_config (id TEXT PRIMARY KEY,value TEXT NOT NULL)");
 db.prepare("INSERT INTO shop_config(id,value) VALUES('business',?) ON CONFLICT(id) DO UPDATE SET value=excluded.value").run(JSON.stringify(info));
}
