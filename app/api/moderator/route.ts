import { NextRequest,NextResponse } from "next/server";
import { communitySql,readBody } from "@/lib/community-server";
import { cookieName,moderatorConfigured,passwordMatches,issueSession,validSession,permitLogin } from "@/lib/moderator-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"};
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers});
const allowed=new Set(["received","reviewed","included","not_included"]);
const authorized=(r:NextRequest)=>validSession(r.cookies.get(cookieName)?.value);
const cookieOptions={httpOnly:true,secure:true,sameSite:"strict" as const,path:"/"};
export async function GET(req:NextRequest){
 if(!moderatorConfigured())return reply({error:"Moderator access has not been configured."},503);
 if(!authorized(req))return reply({error:"Sign in required."},401);
 try{
  const sql=communitySql();
  const page=Number(req.nextUrl.searchParams.get("page")||"0");
  if(!Number.isSafeInteger(page)||page<0||page>10000)return reply({error:"Invalid page."},400);
  const status=req.nextUrl.searchParams.get("status")||"all";
  if(status!=="all"&&!allowed.has(status))return reply({error:"Invalid filter."},400);
  const [counts,rows,retention]=await sql.transaction([
   sql`select status,count(*)::int as count from public.community_contributions group by status`,
   sql`select id,prompt_id,response,status,feedback,created_at,updated_at::text as updated_at from public.community_contributions where (${status}='all' or status=${status}) order by created_at desc,id desc limit 26 offset ${page*25}`,
   sql`select last_success_at,contributions_removed,rate_records_removed from public.community_retention_health where singleton=true`
  ]);
  return reply({counts,rows:rows.slice(0,25),hasMore:rows.length>25,retention:retention[0]??null});
 }catch{return reply({error:"Moderator data unavailable."},503);}
}
export async function POST(req:NextRequest){
 if(!moderatorConfigured())return reply({error:"Moderator access has not been configured."},503);
 if(req.headers.get("origin")!==new URL(req.url).origin)return reply({error:"Invalid origin."},403);
 let body:Record<string,unknown>;try{body=await readBody(req);}catch{return reply({error:"Invalid request."},400);}
 try{
  if(body.action==="login"){
   if(!await permitLogin(req))return reply({error:"Too many attempts. Try again after the hour changes."},429);
   if(!passwordMatches(body.password))return reply({error:"Sign-in failed."},401);
   const res=reply({ok:true});res.cookies.set(cookieName,issueSession(),{...cookieOptions,maxAge:3600});return res;
  }
  if(body.action==="logout"){const res=reply({ok:true});res.cookies.set(cookieName,"",{...cookieOptions,maxAge:0});return res;}
  if(!authorized(req))return reply({error:"Sign in required."},401);
  if(body.action!=="review"||typeof body.id!=="string"||! /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(body.id)||typeof body.status!=="string"||!allowed.has(body.status)||typeof body.feedback!=="string"||body.feedback.length>500||typeof body.updated_at!=="string"||!Number.isFinite(Date.parse(body.updated_at)))return reply({error:"Invalid review."},400);
  const sql=communitySql();
  const rows=await sql`update public.community_contributions set status=${body.status},feedback=${body.feedback.trim()||null},updated_at=now() where id=${body.id}::uuid and updated_at=${body.updated_at}::timestamptz returning id`;
  if(rows.length!==1)return reply({error:"Contribution changed or was withdrawn. Refresh before reviewing."},409);
  return reply({ok:true});
 }catch{return reply({error:"Moderator operation unavailable."},503);}
}
