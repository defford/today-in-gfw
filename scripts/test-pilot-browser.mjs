import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {chromium} from "playwright";
import AxeBuilder from "@axe-core/playwright";
const origin="http://127.0.0.1:3100";
const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3100"],{env:{...process.env,GFW_PARTICIPATION_OPEN:"true",GFW_RATE_SECRET:"synthetic-browser-test-only-key-not-production",DATABASE_URL:"postgresql://fixture:fixture@invalid.invalid/fixture",VERCEL:"0",VERCEL_ENV:"preview"},stdio:"inherit"});
let browser;
try {
 let ready=false;
 for(let i=0;i<45;i++){try{if((await fetch(origin+"/our-future")).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,1000));}
 assert.ok(ready,"Local test server not ready");
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
  const context=await browser.newContext({viewport});
  const page=await context.newPage();
  const receipt="a".repeat(64);let saved=false,reviewed=false;
  await page.route("**/api/community",async route=>{
   const body=route.request().postDataJSON();let json,status=200;
   if(body.action==="submit"){assert.equal(body.consent,true);assert.equal(body.adultConfirmed,true);saved=true;json={receipt};}
   else if(!saved||body.receipt!==receipt){status=404;json={error:"Receipt not found."};}
   else if(body.action==="withdraw"){saved=false;json={withdrawn:true};}
   else {json={status:reviewed?"reviewed":"received",feedback:reviewed?"Synthetic moderator feedback.":null,updated_at:"2026-12-03T12:00:00Z"};}
   await route.fulfill({status,json});
  });
  await page.goto(origin+"/");
  await page.getByRole("link",{name:/Find things to do/}).waitFor();
  await page.getByRole("link",{name:/Catch up on local news/}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Homepage overflows");
  const hero=page.getByTestId("resident-hero");
  assert.ok(await hero.evaluate(el=>{const r=el.getBoundingClientRect();return r.height<720&&r.left>=0&&r.right<=innerWidth+1;}),"Hero is too tall or clipped");
  const heroImage=hero.getByRole("img");
  if(await heroImage.isVisible())assert.ok(await heroImage.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.width<=600&&r.height<=420;}),"Hero image exceeds its intended frame");
  const calendar=page.getByTestId("event-calendar");
  const frame=calendar.getByTestId("calendar-frame");
  const day=calendar.locator('button[data-date]:not([disabled]):not([data-event-count="0"])').first();
  await day.waitFor();
  const chosenDate=await day.getAttribute("data-date");
  const eventCount=Number(await day.getAttribute("data-event-count"));
  assert.ok(eventCount>0,"Expected populated upcoming day");
  const heat=eventCount<=2?1:eventCount<=4?2:eventCount<=7?3:4;
  assert.equal(await day.getAttribute("data-heat"),String(heat));
  const before=await frame.boundingBox();
  await day.click();
  const detail=calendar.getByTestId("calendar-day-detail");
  await detail.waitFor({state:"visible"});
  assert.equal(await detail.locator(".event-row").count(),eventCount,"Heatmap count must equal the day list");
  const after=await frame.boundingBox(), panel=await detail.boundingBox();
  assert.ok(Math.abs(before.width-after.width)<2&&Math.abs(before.height-after.height)<2,"Day view must preserve calendar footprint");
  assert.ok(Math.abs(panel.width-after.width)<3&&Math.abs(panel.height-after.height)<3,"Detail must fill the calendar frame");
  assert.ok(await detail.getByRole("button",{name:/Calendar/}).evaluate(el=>el===document.activeElement),"Back control receives focus");
  await detail.getByRole("button",{name:/Calendar/}).click();
  assert.ok(await calendar.locator('[data-date="'+chosenDate+'"]').evaluate(el=>el===document.activeElement),"Restore keyboard focus to chosen date");
  assert.equal(await detail.count(),0);
  const firstMonth=await calendar.getByTestId("calendar-month").getByRole("heading",{level:3}).innerText();
  await calendar.getByRole("button",{name:"Next month"}).click();
  assert.notEqual(await calendar.getByTestId("calendar-month").getByRole("heading",{level:3}).innerText(),firstMonth);
  await calendar.getByRole("button",{name:"Previous month"}).click();
  assert.equal(await calendar.getByTestId("calendar-month").getByRole("heading",{level:3}).innerText(),firstMonth);
  await calendar.getByRole("searchbox",{name:"Search events"}).fill("no-match-synthetic-7942");
  assert.equal(await calendar.locator('button[data-date]:not([disabled]):not([data-event-count="0"])').count(),0,"Search updates heatmap counts");
  await calendar.locator("button[data-date]:not([disabled])").first().click();
  await detail.getByText("No matching events listed for this day.").waitFor();
  await detail.getByRole("button",{name:/Calendar/}).click();
  await calendar.getByRole("searchbox",{name:"Search events"}).fill("");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Heatmap overflows horizontally");
  const calendarAxe=await new AxeBuilder({page}).include('[data-testid="event-calendar"]').withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  assert.deepEqual(calendarAxe.violations.filter(v=>["critical","serious"].includes(v.impact)).map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],"Serious or critical calendar accessibility violations");
  if(viewport.width<761){
   await page.getByRole("button",{name:"Open navigation menu"}).click();
   await page.getByRole("navigation",{name:"Mobile navigation"}).getByRole("link",{name:/^FAQ/}).click();
  }else{
   await page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"FAQ",exact:true}).click();
  }
  await page.waitForURL("**/faq");
  await page.getByText("What is Today in GFW?",{exact:true}).waitFor();
  await page.getByText("What can I do here?",{exact:true}).click();
  await page.getByRole("link",{name:"Find local events and activities."}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"FAQ overflows");
  await page.goto(origin+"/our-future");
  const submit=page.getByRole("button",{name:"Submit privately"});
  assert.ok(await submit.isDisabled());
  await page.getByLabel("Your response",{exact:true}).fill("Synthetic browser response, not resident information.");
  assert.ok(await submit.isDisabled());
  await page.getByRole("checkbox",{name:/19 years/}).check();
  assert.ok(await submit.isDisabled());
  await page.getByRole("checkbox",{name:/I understand/}).check();
  assert.ok(await submit.isEnabled());
  if(viewport.width>400){await submit.focus();await page.keyboard.press("Enter");}else await submit.click();
  await page.getByText("Thank you. Your contribution was received.").waitFor();
  assert.equal(await page.getByLabel("Your private receipt",{exact:true}).inputValue(),receipt);
  await page.getByRole("button",{name:"I have saved my code"}).click();
  reviewed=true;
  await page.getByRole("button",{name:"Check status"}).click();
  await page.getByText("Synthetic moderator feedback.").waitFor();
  const results=await new AxeBuilder({page}).include(".participation-panel").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  const severe=results.violations.filter(v=>["critical","serious"].includes(v.impact));
  assert.deepEqual(severe.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})),[],"Serious or critical form accessibility violations");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Page overflows horizontally");
  await page.getByRole("button",{name:"Withdraw my contribution"}).click();
  await page.getByRole("button",{name:"Cancel",exact:true}).click();
  await page.getByRole("button",{name:"Check status"}).click();
  await page.getByText("Synthetic moderator feedback.").waitFor();
  await page.getByRole("button",{name:"Withdraw my contribution"}).click();
  await page.getByRole("button",{name:"Confirm withdrawal"}).click();
  await page.getByText("Your original contribution has been withdrawn.").waitFor();
  await page.getByLabel("Private receipt code",{exact:true}).fill(receipt);
  await page.getByRole("button",{name:"Check status"}).click();
  await page.getByRole("alert").filter({hasText:"Receipt not found."}).waitFor();
  console.log("Browser fixture PASS",viewport.width,"px; age/consent, receipt, feedback, cancellation, withdrawal, error announcement, overflow, serious/critical axe checks");
  await context.close();
 }
}finally{if(browser)await browser.close();child.kill("SIGTERM");}
