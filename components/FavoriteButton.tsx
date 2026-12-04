"use client";
import {useState} from "react";
import {toggleFavorite,useFavorites} from "./favorites-store";
import "./favorite.css";

/** Kalp düğmesi: ürünü hesabın favorilerine ekler/çıkarır. */
export default function FavoriteButton({productId,slug,name,variant="card",className=""}:{productId:string;slug?:string;name:string;variant?:"card"|"detail"|"page";className?:string}){
 const fav=useFavorites();
 const active=fav.ids.includes(productId);
 const [pop,setPop]=useState(false);
 return <button type="button" className={`fv-btn fv-${variant} ${active?"active":""} ${pop?"pop":""} ${className}`} aria-pressed={active}
  aria-label={active?`${name} favorilerden çıkar`:`${name} favorilere ekle`} title={active?"Favorilerden çıkar":"Favorilere ekle"}
  onClick={async e=>{e.preventDefault();e.stopPropagation();const result=await toggleFavorite(productId,slug);if(result){setPop(true);setTimeout(()=>setPop(false),450)}}}>
  <svg viewBox="0 0 24 24" width={variant==="card"?18:20} height={variant==="card"?18:20} aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg>
  {variant!=="card"&&<span>{active?"Favorilerimde":"Favorilere ekle"}</span>}
 </button>;
}
