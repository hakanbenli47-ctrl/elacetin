"use client";
import {useEffect,useState} from "react";

/**
 * Sayfadaki tüm kalp düğmelerinin paylaştığı favori durumu.
 * Liste sunucudaki hesaba bağlıdır; giriş yapılmamışsa "benli:login-required" olayıyla giriş kutusu açılır.
 */
type State={status:"idle"|"loading"|"ready"|"guest"|"error";ids:string[]};
let state:State={status:"idle",ids:[]};
const listeners=new Set<(s:State)=>void>();
function set(next:State){state=next;listeners.forEach(l=>l(state))}
let loading:Promise<void>|null=null;

export function loadFavorites(force=false){
 if(loading&&!force)return loading;
 if(!force&&(state.status==="ready"||state.status==="guest"))return Promise.resolve();
 set({...state,status:state.status==="ready"?"ready":"loading"});
 loading=fetch("/api/hesabim/favoriler",{cache:"no-store",credentials:"same-origin"})
  .then(async r=>{if(r.status===401){set({status:"guest",ids:[]});return}const d=await r.json();if(!r.ok)throw Error();set({status:"ready",ids:Array.isArray(d.ids)?d.ids:[]})})
  .catch(()=>set({status:"error",ids:state.ids}))
  .finally(()=>{loading=null});
 return loading;
}

export function requestLogin(reason:"favorite"|"order"|"review",next?:string){
 window.dispatchEvent(new CustomEvent("benli:login-required",{detail:{reason,next:next||window.location.pathname+window.location.search}}));
}

export async function toggleFavorite(productId:string,slug?:string):Promise<boolean|null>{
 await loadFavorites();
 if(state.status==="guest"){requestLogin("favorite");return null}
 const was=state.ids.includes(productId);
 const before=state.ids;
 set({status:"ready",ids:was?before.filter(x=>x!==productId):[productId,...before]});
 if(!was&&slug)window.dispatchEvent(new CustomEvent("benli:track",{detail:{event:"click",target:"favorite_add"}}));
 try{
  const r=await fetch("/api/hesabim/favoriler",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({productId,favorite:!was})});
  const d=await r.json().catch(()=>({}));
  if(r.status===401){set({status:"guest",ids:[]});requestLogin("favorite");return null}
  if(!r.ok)throw Error();
  set({status:"ready",ids:Array.isArray(d.ids)?d.ids:state.ids});
  return !was;
 }catch{set({status:"ready",ids:before});return was}
}

export function useFavorites(){
 const [s,setS]=useState<State>(state);
 useEffect(()=>{listeners.add(setS);setS(state);void loadFavorites();return()=>{listeners.delete(setS)}},[]);
 return s;
}
