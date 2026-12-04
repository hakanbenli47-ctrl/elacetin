import { NextRequest, NextResponse } from "next/server";
import { cookieConfig, googleConfigured, oauthCookie, sessionCookie, token, untoken, verifyGoogleIdToken, redirectUriFor, safeNextPath } from "@/lib/google";
export const runtime="nodejs";export const dynamic="force-dynamic";
type Pending={state:string;nonce:string;verifier:string;next?:string;redirectUri?:string;exp:number};
export async function GET(req:NextRequest){
 const err=(code:string,detail="")=>{
  const clean=detail.toLowerCase().replace(/[^a-z_]/g,"").slice(0,40);
  const r=NextResponse.redirect(new URL("/giris?error="+encodeURIComponent(code)+(clean?"&detay="+clean:""),req.url));
  r.cookies.set(oauthCookie,"",{...cookieConfig,maxAge:0});return r;
 };
 if(!googleConfigured)return err("kurulum");
 const googleError=req.nextUrl.searchParams.get("error");
 if(googleError)return err(googleError==="access_denied"?"iptal":"google",googleError);
 const code=req.nextUrl.searchParams.get("code"),state=req.nextUrl.searchParams.get("state");
 const csrf=untoken<Pending>(req.cookies.get(oauthCookie)?.value);
 // Çerez yoksa: giriş 10 dakikadan uzun sürdü, çerezler engellendi veya giriş başka bir alan adında başlatıldı.
 if(!csrf){console.error("[google-login] oauth cookie missing",{host:req.nextUrl.host});return err("oturum");}
 if(!code||!state||state!==csrf.state)return err("dogrulama");
 try{
  const redirectUri=csrf.redirectUri||redirectUriFor(req);
  const response=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code,client_id:process.env.GOOGLE_CLIENT_ID!,client_secret:process.env.GOOGLE_CLIENT_SECRET!,redirect_uri:redirectUri,grant_type:"authorization_code",code_verifier:csrf.verifier}).toString(),cache:"no-store"});
  if(!response.ok){
   const body=await response.json().catch(()=>({})) as {error?:string;error_description?:string};
   console.error("[google-login] token exchange failed",{status:response.status,error:body.error,description:body.error_description,redirectUri});
   return err("google",body.error||"token");
  }
  const tokens=await response.json() as {id_token?:string};if(!tokens.id_token)return err("google","id_token");
  const identity=await verifyGoogleIdToken(tokens.id_token,csrf.nonce);
  const res=NextResponse.redirect(new URL(safeNextPath(csrf.next),req.url));
  res.cookies.set(sessionCookie,token({sub:identity.sub,name:identity.name||identity.email,email:identity.email,exp:Date.now()+7*86400000}),{...cookieConfig,maxAge:7*86400});res.cookies.set(oauthCookie,"",{...cookieConfig,maxAge:0});return res;
 }catch(e){console.error("[google-login] identity verification failed",e instanceof Error?e.message:e);return err("kimlik");}
}
