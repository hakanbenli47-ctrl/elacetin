"use client";
import {useEffect} from "react";
import "./login-notice.css";

export const LOGIN_NOTICE_MS=2600;
export function googleLoginUrl(next:string){return "/api/google/start?next="+encodeURIComponent(next)}

/** Siparişi tamamlamadan önce Google girişi gerektiğini birkaç saniye gösterip giriş sayfasına yönlendirir. */
export default function LoginRequiredNotice({open,next,onClose,title="Google ile giriş yapmanız gerekiyor",message="Siparişinizi tamamlamak ve daha sonra takip edebilmek için Google hesabınızla giriş yapın. Sepetiniz korunur. Yönlendiriliyorsunuz…"}:{open:boolean;next:string;onClose:()=>void;title?:string;message?:string}){
 useEffect(()=>{
  if(!open)return;
  const t=setTimeout(()=>window.location.assign(googleLoginUrl(next)),LOGIN_NOTICE_MS);
  return()=>clearTimeout(t);
 },[open,next]);
 if(!open)return null;
 return <div className="lr-notice" role="alertdialog" aria-live="assertive" aria-labelledby="lr-title">
  <span className="lr-icon" aria-hidden="true"><svg viewBox="0 0 48 48" width="22" height="22"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.28 5.48-4.82 7.18l7.73 6C44.36 38.02 46.98 31.86 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.11 0 24s.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg></span>
  <div className="lr-text">
   <strong id="lr-title">{title}</strong>
   <span>{message}</span>
   <div className="lr-bar"><i style={{animationDuration:LOGIN_NOTICE_MS+"ms"}}/></div>
  </div>
  <div className="lr-actions"><a href={googleLoginUrl(next)}>Giriş yap</a><button type="button" onClick={onClose}>Vazgeç</button></div>
 </div>;
}
