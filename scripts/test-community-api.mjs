// Run against a dedicated test deployment only. No real resident data.
import assert from "node:assert/strict";
const base = process.env.GFW_TEST_BASE_URL;
const mode = process.env.GFW_TEST_MODE;
assert.ok(base && ["closed","open"].includes(mode), "Set GFW_TEST_BASE_URL and GFW_TEST_MODE (closed/open)");
if (mode === "open") assert.equal(process.env.GFW_SYNTHETIC_TEST_CONFIRMED,"yes","Use an isolated synthetic test deployment only");
const url = new URL("/api/community",base);
async function call(body,expected) {
  const r = await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  assert.equal(r.status,expected,"Unexpected API status");
  assert.match(r.headers.get("cache-control")||"",/no-store/);
  return r.json();
}
const valid={action:"submit",prompt:"pride",response:"Synthetic acceptance test; not a resident contribution.",consent:true,adultConfirmed:true};
if(mode==="closed"){
  await call(valid,503);
  console.log("Closed submission gate passed");
}else{
  await call({...valid,consent:false},400);
  await call({...valid,adultConfirmed:false},400);
  const {adultConfirmed: _ignored,...noAgeConfirmation}=valid;
  await call(noAgeConfirmation,400);
  await call({...valid,prompt:"invalid"},400);
  await call({...valid,response:"short"},400);
  await call({...valid,website:"bot"},400);
  await call({...valid,response:"x".repeat(1501)},400);
  const {receipt}=await call(valid,201);
  assert.match(receipt,/^[a-f0-9]{64}$/);
  try{
    const state=await call({action:"status",receipt},200);
    assert.equal(state.status,"received");
    assert.deepEqual(Object.keys(state).sort(),["feedback","status","updated_at"]);
    await call({action:"status",receipt:"0".repeat(64)},404);
  }finally{
    assert.equal((await call({action:"withdraw",receipt},200)).withdrawn,true);
  }
  await call({action:"status",receipt},404);
  console.log("Synthetic submission, validation, receipt isolation and withdrawal passed");
}
