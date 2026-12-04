import "server-only";
import { getDb } from "./db";
import { dbRequest,isPersistent } from "./persistence";

/** Her Google hesabının favorileri ayrı kayıtta tutulur: benli_config anahtarı "fav_{google-hesap-kimliği}". */
const MAX_FAVORITES=300;
function keyFor(sub:string){
 if(!/^[0-9A-Za-z_-]{1,80}$/.test(sub))throw Error("Geçersiz hesap");
 return "fav_"+sub;
}
function clean(ids:unknown):string[]{
 return Array.isArray(ids)?[...new Set(ids.filter((x):x is string=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,90}$/.test(x)))].slice(0,MAX_FAVORITES):[];
}
export async function getFavorites(sub:string):Promise<string[]>{
 const key=keyFor(sub);
 if(isPersistent){
  const rows=await dbRequest<{value:{ids?:unknown}}[]>(`benli_config?key=eq.${key}&select=value&limit=1`);
  return clean(rows[0]?.value?.ids);
 }
 const db=getDb();
 db.exec("CREATE TABLE IF NOT EXISTS shop_config (id TEXT PRIMARY KEY,value TEXT NOT NULL)");
 const row=db.prepare("SELECT value FROM shop_config WHERE id=?").get(key) as {value:string}|undefined;
 try{return row?clean((JSON.parse(row.value) as {ids?:unknown}).ids):[]}catch{return []}
}
export async function saveFavorites(sub:string,ids:string[]):Promise<string[]>{
 const key=keyFor(sub),value={ids:clean(ids),updatedAt:new Date().toISOString()};
 if(isPersistent){
  await dbRequest("benli_config?on_conflict=key",{method:"POST",prefer:"resolution=merge-duplicates",body:[{key,value}]});
 }else{
  const db=getDb();
  db.exec("CREATE TABLE IF NOT EXISTS shop_config (id TEXT PRIMARY KEY,value TEXT NOT NULL)");
  db.prepare("INSERT INTO shop_config(id,value) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value").run(key,JSON.stringify(value));
 }
 return value.ids;
}
