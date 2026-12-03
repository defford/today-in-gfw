import assert from "node:assert/strict";
import {randomBytes,createHmac} from "node:crypto";
import {spawn} from "node:child_process";
import {request as httpRequest} from "node:http";
import {neon} from "@neondatabase/serverless";
const db=process.env.GFW_TEST_DATABASE_URL;
assert.ok(db&&process.env.VERCEL_ENV==="preview","Dedicated preview build only");
assert.notEqual(new URL(db).hostname,new URL(process.env.DATABASE_URL).hostname,"Test database endpoint must differ from production");
const sql=neon(db);
assert.equal((await sql`select count(*)::int as n from public.community_contributions`)[0].n,0,"Only empty synthetic branch allowed");
const rate=randomBytes(32).toString("hex"),cron=randomBytes(32).toString("hex"),client="fixture.apps.googleusercontent.com",secret=randomBytes(32).toString("hex"),email="fixture@gmail.com";
const base="http://127.0.0.1:3100",origin="https://todayingfw.ca";
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3100"],{env:{...process.env,DATABASE_URL:db,GFW_PARTICIPATION_OPEN:"true",GFW_RATE_SECRET:rate,CRON_SECRET:cron,VERCEL:"0",VERCEL_ENV:"production",GFW_GOOGLE_CLIENT_ID:client,GFW_GOOGLE_CLIENT_SECRET:secret,GFW_MODERATOR_EMAIL:email},stdio:"ignore"});
const session=(expiry)=>{const p=expiry+"."+randomBytes(24).toString("hex");return p+"."+createHmac("sha256",rate).update(JSON.stringify(["gfw-google-moderator-v2","session",client,secret,email,p])).digest("hex");};
const cookie="__Host-gfw-google-moderator="+session(Math.floor(Date.now()/1000)+3600);
let receipt;
async function call(path,status,body,headers={}){
 const r=await new Promise((resolve,reject)=>{const data=body===undefined?undefined:JSON.stringify(body);const req=httpRequest(base+path,{method:data===undefined?"GET":"POST",headers:{...(data===undefined?{}:{"content-type":"application/json","content-length":Buffer.byteLength(data)}),...headers},timeout:15000},res=>{let s="";res.setEncoding("utf8");res.on("data",x=>s+=x);res.on("end",()=>resolve({status:res.statusCode,headers:{get:k=>res.headers[k]},json:async()=>JSON.parse(s)}));});req.on("error",reject);req.on("timeout",()=>req.destroy(new Error("Request timeout")));req.end(data);});
 assert.equal(r.status,status,path+" unexpected status");
 assert.match(r.headers.get("cache-control")||"",/no-store/);return r;
}
const community=async(body,status)=> (await call("/api/community",status,body,{origin:"http://localhost:3100"})).json();
const moderator=async(status,body,sessionCookie=cookie,requestOrigin=origin)=> (await call("/api/moderator",status,body,{host:"todayingfw.ca",cookie:sessionCookie,origin:requestOrigin})).json();
const valid={action:"submit",prompt:"pride",response:"Synthetic pilot acceptance response; not from a resident.",consent:true,adultConfirmed:true};
try{
 let ready=false;for(let i=0;i<30;i++){try{const r=await fetch(base+"/our-future",{signal:AbortSignal.timeout(2000)});if(r.ok&&(await r.text()).includes("Share your perspective")){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,1000));}assert.ok(ready,"Local form unavailable");
 await community({...valid,adultConfirmed:false},400);const {adultConfirmed,...missing}=valid;await community(missing,400);
 await community({...valid,consent:false},400);await community({...valid,prompt:"invalid"},400);await community({...valid,response:"short"},400);await community({...valid,website:"bot"},400);
 await moderator(401,undefined,"");await moderator(401,undefined,cookie.slice(0,-1)+(cookie.endsWith("a")?"b":"a"));await moderator(401,undefined,"__Host-gfw-google-moderator="+session(Math.floor(Date.now()/1000)-1));
 await moderator(401,{action:"login",password:"not-used"},"");
 receipt=(await community(valid,201)).receipt;assert.match(receipt,/^[a-f0-9]{64}$/);
 let state=await community({action:"status",receipt},200);assert.equal(state.status,"received");assert.deepEqual(Object.keys(state).sort(),["feedback","status","updated_at"]);
 const queue=await moderator(200);assert.equal(queue.rows.length,1);const row=queue.rows[0];assert.equal(row.response,valid.response);assert.ok(!("receipt_hash" in row));assert.equal(row.status,"received");
 const review={action:"review",id:row.id,updated_at:row.updated_at,status:"reviewed",feedback:"Synthetic reviewer feedback"};
 await moderator(403,review,cookie,"https://example.invalid");await moderator(401,review,"");
 await moderator(200,review);await moderator(409,review);
 state=await community({action:"status",receipt},200);assert.equal(state.status,"reviewed");assert.equal(state.feedback,review.feedback);
 assert.equal((await community({action:"withdraw",receipt},200)).withdrawn,true);await community({action:"status",receipt},404);receipt=undefined;
 assert.equal((await moderator(200)).rows.length,0);
 await call("/api/community-retention",401);const h=randomBytes(32).toString("hex"),bucket="synthetic-expired:"+randomBytes(8).toString("hex");
 await sql`insert into public.community_contributions(receipt_hash,prompt_id,response,created_at) values (${h},'pride','Synthetic expired response fixture',now()-interval '181 days')`;
 await sql`insert into public.community_rate_limits(bucket,window_start,attempts) values (${bucket},now()-interval '8 days',1)`;
 const retention=await (await call("/api/community-retention",200,undefined,{authorization:"Bearer "+cron})).json();
 assert.equal(retention.contributionsRemoved,1);assert.ok(retention.rateRecordsRemoved>=1);
 const health=(await moderator(200)).retention;assert.ok(health.last_success_at);assert.equal(health.contributions_removed,1);
 assert.equal((await sql`select count(*)::int as n from public.community_contributions`)[0].n,0);
 console.log("P3 CURRENT LIFECYCLE PASS: age and consent, actual moderator API with test-only signed session, rejected unauthenticated/expired/tampered sessions, cross-origin denial, stale review conflict, receipt feedback, withdrawal, authenticated retention and durable health; zero contribution rows.");
}finally{if(receipt){try{await community({action:"withdraw",receipt},200)}catch{}}child.kill("SIGTERM");}
