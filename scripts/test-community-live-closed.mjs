// Read-only live smoke checks for a deployment whose participation flag is closed.
// A valid submission request is expected to fail; no resident data is used.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
const base = new URL(process.env.GFW_TEST_BASE_URL || "https://todayingfw.ca");
assert.equal(base.protocol,"https:");
const request = (path,opts) => fetch(new URL(path,base),{...opts,redirect:"error",signal:AbortSignal.timeout(20000)});
for (const [path,expected] of [["/our-future","Contributions are not open yet"],["/participation-privacy","Northern Virginia"],["/our-future/findings","No community findings have been published yet"]]) {
  const r=await request(path);
  assert.equal(r.status,200,path);
  assert.ok((await r.text()).includes(expected),path+" missing expected closed-launch content");
  console.log(path+": OK");
}
const valid={action:"submit",prompt:"pride",response:"Synthetic closed-gate check; not a resident response.",consent:true,adultConfirmed:true};
async function post(body,status,extraHeaders={}) {
  const r=await request("/api/community",{method:"POST",headers:{"content-type":"application/json",...extraHeaders},body:JSON.stringify(body)});
  assert.equal(r.status,status);
  assert.match(r.headers.get("cache-control")||"",/no-store/);
  const result=await r.json();
  assert.equal(typeof result.error,"string");
  assert.ok(!("receipt" in result));
}
await post(valid,503);
await post(valid,403,{origin:"https://example.invalid"});
await post({action:"status",receipt:"invalid"},400);
await post({action:"status",receipt:randomBytes(32).toString("hex")},404);
const cron=await request("/api/community-retention");
assert.equal(cron.status,401);
console.log("Closed gate, origin validation, receipt validation, database miss and retention authorization passed.");
