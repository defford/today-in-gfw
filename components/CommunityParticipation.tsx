"use client";

import { useState, type FormEvent } from "react";
import { prompts, statusLabels } from "@/lib/community";

type Result = { receipt?: string; status?: string; feedback?: string | null; updated_at?: string; withdrawn?: boolean; error?: string };
async function request(body: object): Promise<Result> {
  const res = await fetch("/api/community",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});
  const data: Result = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}
export default function CommunityParticipation({open,configured}:{open:boolean;configured:boolean}) {
  const [prompt,setPrompt] = useState<string>("pride");
  const [response,setResponse] = useState("");
  const [consent,setConsent] = useState(false);
  const [adultConfirmed,setAdultConfirmed] = useState(false);
  const [website,setWebsite] = useState("");
  const [receipt,setReceipt] = useState("");
  const [lookup,setLookup] = useState("");
  const [status,setStatus] = useState<Result|null>(null);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [confirmWithdrawal,setConfirmWithdrawal] = useState(false);
  async function submit(e:FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);setError("");
    try {
      const data=await request({action:"submit",prompt,response,consent,adultConfirmed,website});
      if (!data.receipt) throw new Error("A receipt could not be confirmed.");
      setReceipt(data.receipt);setLookup(data.receipt);setResponse("");setConsent(false);setAdultConfirmed(false);setStatus(null);
    } catch(e) {setError(e instanceof Error?e.message:"Please try again.");}
    finally {setBusy(false);}
  }
  async function track(action:"status"|"withdraw") {
    if (busy) return;
    setBusy(true);setError("");setStatus(null);
    try {const data=await request({action,receipt:lookup.trim()});setStatus(data);if(action==="withdraw"){if(receipt===lookup.trim())setReceipt("");setLookup("");setConfirmWithdrawal(false);}}
    catch(e){setError(e instanceof Error?e.message:"Please try again.");}
    finally {setBusy(false);}
  }
  return <div className="participation-panel">
    {open ? <form onSubmit={submit} className="participation-form">
      <h3>Share your perspective</h3>
      <p>Choose one question. A few sentences are enough. No account or name is required.</p>
      <label htmlFor="community-prompt">Question</label>
      <select id="community-prompt" value={prompt} onChange={e=>setPrompt(e.target.value)}>{prompts.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select>
      <label htmlFor="community-response">Your response</label>
      <textarea id="community-response" value={response} onChange={e=>setResponse(e.target.value)} minLength={10} maxLength={1500} required rows={5} aria-describedby="community-length"/>
      <small id="community-length">{response.length}/1500 characters</small>
      <div hidden aria-hidden="true"><label htmlFor="community-website">Website</label><input id="community-website" value={website} onChange={e=>setWebsite(e.target.value)} tabIndex={-1} autoComplete="off"/></div>
      <label className="participation-consent"><input type="checkbox" checked={adultConfirmed} onChange={e=>setAdultConfirmed(e.target.checked)} required/><span>I confirm that I am 19 years of age or older.</span></label>
      <label className="participation-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/><span>I understand the <a href="/participation-privacy" target="_blank" rel="noreferrer">participation privacy notice</a> and agree that my response may inform non-identifying community findings. I have not included private information about myself or others.</span></label>
      <button className="btn btn-outline" type="submit" disabled={busy||!consent||!adultConfirmed||response.trim().length<10||Boolean(receipt)}>{busy?"Working…":"Submit privately"}</button>
      {receipt && <div className="participation-receipt" role="status"><strong>Thank you. Your contribution was received.</strong><p>Save this private code now. You can check your contribution or withdraw it using this code. It cannot be recovered if lost. Do not share it publicly.</p><label htmlFor="new-receipt">Your private receipt</label><input id="new-receipt" readOnly value={receipt} onFocus={e=>e.target.select()}/><button type="button" className="btn btn-outline" onClick={()=>setReceipt("")}>I have saved my code</button></div>}
    </form>:<div><h3>Contributions are not open yet</h3><p>We are preparing a safe, private way for residents to take part. The initial pilot will be limited to residents aged 19 and older. The first question and initiative plan are available now.</p></div>}
    {configured && <form className="participation-form participation-tracker" onSubmit={e=>{e.preventDefault();void track("status");}}>
      <h3>Follow your contribution</h3>
      <p>Use your receipt to check whether your response has been considered, or to withdraw it. No account is needed.</p>
      <label htmlFor="community-receipt">Private receipt code</label><input id="community-receipt" value={lookup} onChange={e=>{setLookup(e.target.value);setStatus(null);setConfirmWithdrawal(false);}} autoComplete="off" spellCheck={false} maxLength={64} required/>
      <button className="btn btn-outline" disabled={busy||lookup.trim().length!==64}>Check status</button>
      {status?.status && <div className="participation-receipt" role="status"><strong>{statusLabels[status.status]??"Status unavailable"}</strong>{status.feedback&&<p>{status.feedback}</p>}{status.updated_at&&<p>Updated {new Date(status.updated_at).toLocaleDateString("en-CA",{timeZone:"America/St_Johns"})}</p>}<button className="participation-text-button" type="button" onClick={()=>setConfirmWithdrawal(true)}>Withdraw my contribution</button></div>}
      {confirmWithdrawal && <div><p>Withdraw your original response? Previously published non-identifying findings cannot necessarily be undone.</p><button type="button" className="btn btn-outline" disabled={busy} onClick={()=>void track("withdraw")}>Confirm withdrawal</button> <button type="button" onClick={()=>setConfirmWithdrawal(false)}>Cancel</button></div>}
      {status?.withdrawn && <p role="status">Your original contribution has been withdrawn.</p>}
    </form>}
    {error && <p role="alert" className="participation-error">{error}</p>}
  </div>;
}
