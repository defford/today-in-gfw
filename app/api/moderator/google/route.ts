import {NextRequest,NextResponse} from "next/server";
import {moderatorConfigured,canonicalRequest,permitLogin,newOAuthTransaction,oauthCookie,oauthCookieOptions,oauthRedirectURI} from "@/lib/moderator-server";
import {createHash} from "node:crypto";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest){
 const headers={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow"};
 if(!canonicalRequest(req)||!moderatorConfigured())return NextResponse.json({error:"Google moderator sign-in is not configured."},{status:503,headers});
 try{
  if(!await permitLogin(req))return NextResponse.json({error:"Too many sign-in attempts. Try again later."},{status:429,headers});
  const {transaction,cookie}=newOAuthTransaction();
  const url=new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search=new URLSearchParams({client_id:process.env.GFW_GOOGLE_CLIENT_ID!,redirect_uri:oauthRedirectURI,response_type:"code",scope:"openid email",state:transaction.state,nonce:transaction.nonce,code_challenge:createHash("sha256").update(transaction.verifier).digest("base64url"),code_challenge_method:"S256",prompt:"select_account",login_hint:process.env.GFW_MODERATOR_EMAIL!}).toString();
  const res=NextResponse.redirect(url,{status:303,headers});res.cookies.set(oauthCookie,cookie,{...oauthCookieOptions,maxAge:600});return res;
 }catch{return NextResponse.json({error:"Sign-in unavailable."},{status:503,headers});}
}
