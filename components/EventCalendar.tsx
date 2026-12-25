"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./EventCalendar.module.css";

export type RegistryEvent = {
  id: string; title: string; dates: string[]; multiday: { start: string; end: string } | null;
  weekday: number | null; time: string | null; venue: string | null; town: string;
  price: string | null; category: string; recurring: boolean; recurrenceDetail?: string | null;
  sourceUrl: string | null; sourceType?: string; lastVerified?: string; notes?: string | null;
};
type Occurrence = RegistryEvent & { date: string; ongoing?: boolean };
const DAY = 86_400_000;
// The registry does not confirm normal weekly sessions on these holiday dates.
// Explicitly dated events still appear; withholding is not a cancellation claim.
const unverifiedHolidayDates = new Set(["2026-12-25", "2027-01-01"]);
const asNoon = (iso: string) => new Date(`${iso}T12:00:00Z`);
const addDays = (iso: string, n: number) => new Date(asNoon(iso).getTime() + n * DAY).toISOString().slice(0, 10);
const weekday = (iso: string) => asNoon(iso).getUTCDay();
const prettyDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" }).format(asNoon(iso));
const monthName = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", month: "long", year: "numeric" }).format(asNoon(iso));
function shiftMonth(iso:string,n:number){const d=asNoon(iso);return new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,1,12)).toISOString().slice(0,10);}
const heatLevel=(n:number)=>n===0?0:n<=2?1:n<=4?2:n<=7?3:4;
function safeUrl(s: string | null) {
  try { if (!s) return null; const u = new URL(s); return ["http:", "https:"].includes(u.protocol) ? u.href : null; }
  catch { return null; }
}
function categorize(e: Occurrence, v: string) {
  if (v === "all") return true;
  const cat = (e.category || "").toLowerCase(), title = e.title.toLowerCase(), both = `${cat} ${title}`;
  if (v === "music") return /music|karaoke|concert/.test(both) || /trivia|pub|dance|dj|wing night/.test(title);
  if (v === "family") return /family|kids|children|storytime|trunk or treat|slime|skating|game day|haunted trail/.test(both);
  if (v === "arts") return /arts|craft|gallery|painting|clay|slime/.test(both);
  if (v === "markets") return /market|fair|sale/.test(both);
  if (v === "community") return /community|halloween/.test(cat);
  return true;
}
function sortTime(s: string | null) {
  if (!s) return 9999;
  const m = s.match(/(?:^|\s)(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
  if (!m) return 8000;
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === "pm") h += 12;
  return h * 60 + Number(m[2] || 0);
}
function expand(e: RegistryEvent, base: string, max: string): Occurrence[] {
  const result: Occurrence[] = [];
  if (Array.isArray(e.dates)) for (const d of e.dates) if (d >= base && d <= max) result.push({ ...e, date: d });
  if (e.multiday?.start && e.multiday?.end) {
    let d = e.multiday.start > base ? e.multiday.start : base;
    for (let i = 0; i < 32 && d <= e.multiday.end && d <= max; i++, d = addDays(d, 1)) result.push({ ...e, date: d, ongoing: d !== e.multiday.start });
  }
  if (Number.isInteger(e.weekday) && e.weekday !== null && e.weekday >= 0 && e.weekday <= 6) {
    // Registry weekdays use Monday=0 while JavaScript starts Sunday=0.
    const day = (e.weekday + 1) % 7;
    for (let i = 0; i < 31; i++) {
      const d = addDays(base, i);
      if (d > max) break;
      if (weekday(d) === day && !unverifiedHolidayDates.has(d)) result.push({ ...e, date: d });
    }
  }
  // Prevent duplicate entries where explicit dates overlap a multi-day schedule.
  return [...new Map(result.map(o => [o.date, o])).values()];
}
function EventRow({ event: e }: { event: Occurrence }) {
  const source = safeUrl(e.sourceUrl);
  const price = e.price?.trim();
  const isFree = /^free$/i.test(price ?? "");
  return <article className="event-row">
    <div className="event-info">
      <div className="event-meta">{e.recurring ? "WEEKLY" : e.ongoing ? "FESTIVAL" : (e.category || "EVENT").toUpperCase()}</div>
      <h4 className="event-title">{e.title}</h4>
      <p className="event-description">{e.time || "Time to be confirmed"}{e.ongoing ? " · Festival continues" : ""}</p>
    </div>
    <div className="event-place"><b>{e.venue || "Venue to be confirmed"}</b></div>
    <div className="event-side">
      {price && <span className={isFree ? "price-free" : "price-paid"}>{isFree ? "FREE" : price}</span>}
      {source ? <a className="event-source" href={source} target="_blank" rel="noopener noreferrer" aria-label={`View source post for ${e.title}`}>Source post ↗</a> : <span className="event-source" style={{ textDecoration: "none", color: "#96a19a" }} title="No public event link available">Check with organizer</span>}
    </div>
  </article>;
}
export default function EventCalendar({ events, asOf, today }: { events: RegistryEvent[]; asOf: string; today: string }) {
  const [offset,setOffset]=useState(0);
  const [category,setCategory]=useState("all");
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState<string|null>(null);
  const monthStart=shiftMonth(today,offset);
  const monthEnd=addDays(shiftMonth(monthStart,1),-1);
  const first=weekday(monthStart);
  const monthLength=Number(monthEnd.slice(8));
  const days=Array.from({length:42},(_,i)=>i>=first&&i<first+monthLength?addDays(monthStart,i-first):null);
  const byDay=useMemo(()=>{
    const base=monthStart>today?monthStart:today;
    const entries=events.filter(e => e.town === "Grand Falls-Windsor").flatMap(e=>expand(e,base,monthEnd))
      .filter(e=>categorize(e,category))
      .filter(e=>!search.trim()||`${e.title} ${e.venue} ${e.notes||""}`.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a,b)=>a.date.localeCompare(b.date)||sortTime(a.time)-sortTime(b.time)||a.title.localeCompare(b.title));
    const map=new Map<string,Occurrence[]>();
    for(const e of entries){const list=map.get(e.date)??[];list.push(e);map.set(e.date,list);}
    return map;
  },[events,today,monthStart,monthEnd,category,search]);
  const lastDate=useRef<string|null>(null),back=useRef<HTMLButtonElement>(null),monthRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(selected){back.current?.focus();}
    else if(lastDate.current){monthRef.current?.querySelector<HTMLButtonElement>(`[data-date="${lastDate.current}"]`)?.focus();lastDate.current=null;}
  },[selected]);
  const selectDate=(date:string)=>{lastDate.current=date;setSelected(date);};
  const selectedEvents=selected?byDay.get(selected)??[]:[];
  return <div className={styles.calendar} data-testid="event-calendar">
    <div className={styles.filters}>
      <label className={styles.search}><input type="search" aria-label="Search events" placeholder="Search events or places…" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <select aria-label="Event category" value={category} onChange={e=>setCategory(e.target.value)}><option value="all">All events</option><option value="music">Music & nights out</option><option value="family">Family & kids</option><option value="arts">Arts & creativity</option><option value="markets">Markets & fairs</option><option value="community">Community</option></select>
    </div>
    <div className={styles.shell} data-testid="calendar-frame">
      <div ref={monthRef} className={styles.month} data-hidden={Boolean(selected)} aria-hidden={selected?true:undefined} data-testid="calendar-month">
        <div className={styles.header}>
          <button className={styles.arrow} type="button" aria-label="Previous month" disabled={offset===0} onClick={()=>setOffset(0)}>‹</button>
          <h3 aria-live="polite">{monthName(monthStart)}</h3>
          <button className={styles.arrow} type="button" aria-label="Next month" disabled={offset===1} onClick={()=>setOffset(1)}>›</button>
        </div>
        <div className={styles.weekdays} aria-hidden="true">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><span key={d}>{d}</span>)}</div>
        <div className={styles.grid} role="group" aria-label={`Events in ${monthName(monthStart)}`}>
          {days.map((date,i)=>{
            if(!date)return <div key={`blank-${i}`} className={styles.blank} aria-hidden="true"/>;
            const count=byDay.get(date)?.length??0,past=date<today;
            return <button type="button" key={date} className={styles.day} data-date={date} data-event-count={count} data-heat={heatLevel(count)} disabled={past} aria-current={date===today?"date":undefined} aria-label={`${prettyDay(date)}${date===today?", today":""}, ${past?"past date":count+" "+(count===1?"event":"events")}`} onClick={()=>selectDate(date)}>
              <span className={styles.date}>{Number(date.slice(8))}</span>
              {!past&&<span className={styles.count}>{count}<span className={styles.countWord}> {count===1?"event":"events"}</span></span>}
            </button>;
          })}
        </div>
        <div className={styles.legend} aria-label="Event count colour scale">{["0","1–2","3–4","5–7","8+"].map((n,i)=><span key={n}><i className={styles.swatch} data-heat={i} aria-hidden="true"/>{n}</span>)}<span>events per day</span></div>
      </div>
      {selected&&<section className={styles.detail} aria-label={`Events on ${prettyDay(selected)}`} data-testid="calendar-day-detail">
        <div className={styles.detailHeader}>
          <button type="button" className={styles.back} ref={back} onClick={()=>setSelected(null)}>← Calendar</button>
          <div><h3>{prettyDay(selected)}</h3><p aria-live="polite">{selectedEvents.length} {selectedEvents.length===1?"event":"events"}</p></div>
        </div>
        <div className={styles.detailBody} tabIndex={0} aria-label="Events list" role="region">
          {selectedEvents.length?selectedEvents.map(e=><EventRow key={`${e.id}-${e.date}`} event={e}/>):<p className={styles.empty}>No matching events listed for this day.</p>}
        </div>
      </section>}
    </div>
    <p className={styles.note}>Choose a date to see its events. Upcoming recurring events follow their listed schedule; check with organizers before attending. {today <= "2027-01-01" && <>Regular weekly listings are withheld on December 25, 2026 and January 1, 2027 unless specifically dated for those days; this does not mean they are cancelled. </>} Updated <time dateTime={asOf}>{asOf}</time>.</p>
  </div>;
}
