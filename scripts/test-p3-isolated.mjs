import assert from "node:assert/strict";
import { randomBytes, createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { neon } from "@neondatabase/serverless";
const db = process.env.GFW_TEST_DATABASE_URL;
assert.ok(db && process.env.VERCEL_ENV==="preview","Only run in a dedicated preview build");
assert.notEqual(new URL(db).hostname,new URL(process.env.DATABASE_URL).hostname,"Test DB must have a different endpoint");
const sql=neon(db);
const [before]=await sql`select (select count(*)::int from public.community_contributions) as contributions,(select count(*)::int from public.community_rate_limits) as counters`;
assert.equal(before.contributions,0,"Test database must contain no contributions");
assert.equal(before.counters,0,"Test database must contain no counters");
const cronSecret=randomBytes(32).toString("hex");
const base="http://127.0.0.1:3100";
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3100"],{env:{...process.env,DATABASE_URL:db,GFW_PARTICIPATION_OPEN:"true",GFW_RATE_SECRET:randomBytes(32).toString("hex"),CRON_SECRET:cronSecret,VERCEL:"0"},stdio:"ignore"});
let receipt;
async function post(body,status){
 const r=await fetch(base+"/api/community",{method:"POST",headers:{"content-type":"application/json",origin:"http://localhost:3100"},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,status,"Unexpected API response");
 assert.match(r.headers.get("cache-control")||"",/no-store/);
 return r.json();
}
const valid={action:"submit",prompt:"pride",response:"Synthetic isolated P3 test; not a resident contribution.",consent:true};
try{
 let ready=false;
 for(let i=0;i<30;i++){try{const r=await fetch(base+"/our-future",{signal:AbortSignal.timeout(2000)});if(r.ok){assert.ok((await r.text()).includes("Share your perspective"));ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,1000));}
 assert.ok(ready,"Local server or open form unavailable");
 await post({...valid,consent:false},400);
 await post({...valid,prompt:"invalid"},400);
 await post({...valid,response:"short"},400);
 await post({...valid,response:"x".repeat(1501)},400);
 await post({...valid,website:"bot"},400);
 receipt=(await post(valid,201)).receipt;
 assert.match(receipt,/^[a-f0-9]{64}$/);
 const hash=createHash("sha256").update(receipt).digest("hex");
 let state=await post({action:"status",receipt},200);
 assert.equal(state.status,"received");
 assert.deepEqual(Object.keys(state).sort(),["feedback","status","updated_at"]);
 await post({action:"status",receipt:randomBytes(32).toString("hex")},404);
 await sql`update public.community_contributions set status='reviewed',feedback='Synthetic review feedback',updated_at=now() where receipt_hash=${hash}`;
 state=await post({action:"status",receipt},200);
 assert.equal(state.status,"reviewed");assert.equal(state.feedback,"Synthetic review feedback");
 assert.equal((await post({action:"withdraw",receipt},200)).withdrawn,true);
 await post({action:"status",receipt},404);receipt=undefined;
 const h=randomBytes(32).toString("hex");
 await sql`insert into public.community_contributions(receipt_hash,prompt_id,response,created_at) values (${h},'pride','Synthetic expired test response',now()-interval '181 days')`;
 await sql`insert into public.community_rate_limits(bucket,window_start,attempts) values ('synthetic-expired',now()-interval '8 days',1)`;
 const bad=await fetch(base+"/api/community-retention");assert.equal(bad.status,401);
 const good=await fetch(base+"/api/community-retention",{headers:{authorization:"Bearer "+cronSecret}});assert.equal(good.status,200);
 const result=await good.json();assert.equal(result.contributionsRemoved,1);assert.equal(result.rateRecordsRemoved,1);
 const [after]=await sql`select count(*)::int as n from public.community_contributions`;assert.equal(after.n,0);
 console.log("P3 ISOLATED ACCEPTANCE PASS: open form, validation, submit, status, review feedback, withdrawal, retention authorization and expired-row cleanup; no synthetic responses remain");
}finally{if(receipt){try{await post({action:"withdraw",receipt},200)}catch{}}child.kill("SIGTERM");}
