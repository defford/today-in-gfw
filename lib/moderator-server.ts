import { createHash,createHmac,randomBytes,timingSafeEqual } from "node:crypto";
import { communityConfigured,communitySql,rateBucket } from "@/lib/community-server";
export const cookieName="__Host-gfw-moderator";
const lifetime=3600;
const secret=()=>process.env.GFW_MODERATOR_SECRET || "";
export function moderatorConfigured(){return communityConfigured() && secret().length>=32 && process.env.VERCEL_ENV==="production";}
const digest=(v:string)=>createHash("sha256").update(v).digest();
export function passwordMatches(v:unknown){return moderatorConfigured() && typeof v==="string" && timingSafeEqual(digest(v),digest(secret()));}
const sign=(v:string)=>createHmac("sha256",secret()).update("gfw-moderator-session-v1:"+v).digest("hex");
export function issueSession(){const payload=String(Math.floor(Date.now()/1000)+lifetime)+"."+randomBytes(24).toString("hex");return payload+"."+sign(payload);}
export function validSession(v:string|undefined){if(!moderatorConfigured()||!v||!/^\d{10}\.[a-f0-9]{48}\.[a-f0-9]{64}$/.test(v))return false;const [expiry,nonce,mac]=v.split(".");const now=Math.floor(Date.now()/1000);return Number(expiry)>now&&Number(expiry)<=now+lifetime&&timingSafeEqual(Buffer.from(mac,"hex"),Buffer.from(sign(expiry+"."+nonce),"hex"));}
export async function permitLogin(req:Request){const sql=communitySql();const bucket="moderator-login:"+rateBucket(req);const [[global],[local]]=await sql.transaction([sql`insert into public.community_rate_limits as r(bucket,window_start,attempts) values ('moderator-login:global',date_trunc('hour',now()),1) on conflict(bucket,window_start) do update set attempts=r.attempts+1 returning attempts`,sql`insert into public.community_rate_limits as r(bucket,window_start,attempts) values (${bucket},date_trunc('hour',now()),1) on conflict(bucket,window_start) do update set attempts=r.attempts+1 returning attempts`]);return global.attempts<=50&&local.attempts<=5;}
