import {NextRequest,NextResponse} from "next/server";
import {moderatorConfigured,canonicalRequest,readOAuthTransaction,oauthCookie,oauthCookieOptions,oauthRedirectURI,cookieName,issueSession,sessionCookieOptions} from "@/lib/moderator-server";
import {equalSecret,verifyGoogleIdentity} from "@/lib/moderator-oidc";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex, nofollow"};
function redirect(error?:string){
 const url=new URL("https://todayingfw.ca/moderator");
 if(error)url.searchParams.set("auth",error);
 const res=NextResponse.redirect(url,{status:303,headers});
 res.cookies.set(oauthCookie,"",{...oauthCookieOptions,maxAge:0});
 return res;
}
export async function GET(req:NextRequest){
 if(!canonicalRequest(req)||!moderatorConfigured())return NextResponse.json({error:"Google moderator sign-in is not configured."},{status:503,headers});
 try{
  const params=req.nextUrl.searchParams,code=params.get("code"),state=params.get("state");
  const txn=readOAuthTransaction(req.cookies.get(oauthCookie)?.value);
  if(params.has("error")||!txn||!code||code.length>4096||!state||!equalSecret(state,txn.state))return redirect("failed");
  const tokenResponse=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code,client_id:process.env.GFW_GOOGLE_CLIENT_ID!,client_secret:process.env.GFW_GOOGLE_CLIENT_SECRET!,redirect_uri:oauthRedirectURI,grant_type:"authorization_code",code_verifier:txn.verifier}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
  if(!tokenResponse.ok)return redirect("failed");
  const tokens=await tokenResponse.json();
  if(typeof tokens.id_token!=="string")return redirect("failed");
  const certs=await fetch("https://www.googleapis.com/oauth2/v3/certs",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
  if(!certs.ok)return redirect("failed");
  const jwks=await certs.json();if(!Array.isArray(jwks.keys))return redirect("failed");
  verifyGoogleIdentity(tokens.id_token,jwks.keys,process.env.GFW_GOOGLE_CLIENT_ID!,txn.nonce,process.env.GFW_MODERATOR_EMAIL!);
  const res=redirect();res.cookies.set(cookieName,issueSession(),{...sessionCookieOptions,maxAge:3600});return res;
 }catch{return redirect("failed");}
}
