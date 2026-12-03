import {createHmac,randomBytes,timingSafeEqual} from "node:crypto";
import {communityConfigured,communitySql,rateBucket} from "@/lib/community-server";
export const cookieName="__Host-gfw-google-moderator";
export const oauthCookie="__Host-gfw-oauth";
export const oauthRedirectURI="https://todayingfw.ca/api/moderator/google/callback";
export const sessionCookieOptions={httpOnly:true,secure:true,sameSite:"strict" as const,path:"/"};
export const oauthCookieOptions={httpOnly:true,secure:true,sameSite:"lax" as const,path:"/"};
const lifetime=3600;
export function canonicalRequest(req:Request){return req.headers.get("host")==="todayingfw.ca";}
export function moderatorConfigured(){return communityConfigured()&&process.env.VERCEL_ENV==="production"&&Boolean(process.env.GFW_GOOGLE_CLIENT_ID?.endsWith(".apps.googleusercontent.com")&&(process.env.GFW_GOOGLE_CLIENT_SECRET?.length??0)>=16&&process.env.GFW_MODERATOR_EMAIL?.endsWith("@gmail.com"));}
const sign=(kind:string,v:string)=>createHmac("sha256",process.env.GFW_RATE_SECRET!).update(JSON.stringify(["gfw-google-moderator-v2",kind,process.env.GFW_GOOGLE_CLIENT_ID,process.env.GFW_GOOGLE_CLIENT_SECRET,process.env.GFW_MODERATOR_EMAIL,v])).digest("hex");
function signed(kind:string,payload:string){return payload+"."+sign(kind,payload);}
function unsigned(kind:string,value:string|undefined){if(!moderatorConfigured()||!value||value.length>2048)return null;const i=value.lastIndexOf(".");if(i<1)return null;const payload=value.slice(0,i),mac=value.slice(i+1);if(!/^[a-f0-9]{64}$/.test(mac)||!timingSafeEqual(Buffer.from(mac,"hex"),Buffer.from(sign(kind,payload),"hex")))return null;return payload;}
export function issueSession(){return signed("session",String(Math.floor(Date.now()/1000)+lifetime)+"."+randomBytes(24).toString("hex"));}
export function validSession(v:string|undefined){const payload=unsigned("session",v);if(!payload||!/^\d{10}\.[a-f0-9]{48}$/.test(payload))return false;const expiry=Number(payload.split(".")[0]),now=Math.floor(Date.now()/1000);return expiry>now&&expiry<=now+lifetime;}
const random=()=>randomBytes(32).toString("base64url");
type Transaction={state:string;nonce:string;verifier:string;expiry:number};
export function newOAuthTransaction(){const transaction:Transaction={state:random(),nonce:random(),verifier:random(),expiry:Math.floor(Date.now()/1000)+600};return {transaction,cookie:signed("transaction",Buffer.from(JSON.stringify(transaction)).toString("base64url"))};}
export function readOAuthTransaction(value:string|undefined):Transaction|null{const payload=unsigned("transaction",value);if(!payload)return null;try{const t=JSON.parse(Buffer.from(payload,"base64url").toString("utf8")),now=Math.floor(Date.now()/1000);if(![t.state,t.nonce,t.verifier].every(x=>typeof x==="string"&&/^[A-Za-z0-9_-]{43}$/.test(x))||!Number.isInteger(t.expiry)||t.expiry<=now||t.expiry>now+600)return null;return t;}catch{return null;}}
export async function permitLogin(req:Request){const sql=communitySql();const bucket="moderator-login:"+rateBucket(req);const [[global],[local]]=await sql.transaction([sql`insert into public.community_rate_limits as r(bucket,window_start,attempts) values ('moderator-login:global',date_trunc('hour',now()),1) on conflict(bucket,window_start) do update set attempts=r.attempts+1 returning attempts`,sql`insert into public.community_rate_limits as r(bucket,window_start,attempts) values (${bucket},date_trunc('hour',now()),1) on conflict(bucket,window_start) do update set attempts=r.attempts+1 returning attempts`]);return global.attempts<=50&&local.attempts<=5;}
