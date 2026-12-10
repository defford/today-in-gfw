import type { Metadata } from "next";
import Link from "next/link";
import JournalNav from "@/components/JournalNav";
import { topics } from "@/lib/knowledge";

export const metadata: Metadata = {title:"Understand our town · Today in GFW",description:"A growing, source-linked record of what we know, what we are investigating and what remains unanswered in Grand Falls-Windsor.",alternates:{canonical:"/knowledge"}};

export default function KnowledgePage(){
  return <><JournalNav/><main className="movement-page">

    <section className="movement-banner"><div className="wrap">
      
      <h1>Understand <em>our town.</em></h1>
      <p>Explore housing, jobs, culture and the other things that shape life in Grand Falls-Windsor.</p>

    </div></section>
    <div className="wrap movement-content knowledge-content">
      <section id="town-in-numbers" aria-labelledby="town-numbers-title">
        <h2 id="town-numbers-title">Our town in numbers</h2>
        <p>A starting point for understanding how life in Grand Falls-Windsor, Newfoundland and Labrador is changing. These are municipal figures, not the wider regional catchment. Different measures have different reference dates.</p>
        <div className="movement-grid knowledge-grid">
          <article><p className="movement-kicker">Population · July 1, 2025</p><h3>14,510 residents (estimate)</h3><p>Up 223 from the comparable July 1, 2021 estimate of 14,287 (1.6%). Population estimates can be revised and are not identical to census counts.</p><p><a href="https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710015501">Statistics Canada, table 17-10-0155-01 ↗</a> · released January 14, 2026</p></article>
          <article><p className="movement-kicker">Housing · 2021 census</p><h3>6,122 occupied private dwellings</h3><p>Of 6,628 total private dwellings, 6,122 were occupied by usual residents, compared with 6,091 in 2016. The difference between total and occupied dwellings is not a measure of available rentals or the current vacancy rate.</p><p><a href="https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=9810000301">Statistics Canada, table 98-10-0003-01 ↗</a></p></article>
          <article><p className="movement-kicker">Housing delivery · November 17, 2026</p><h3>2 Habitat homes completed</h3><p>The Town reported the completion of a modular duplex and presentation of keys to two families. This is one documented project outcome, not a town-wide count of new housing.</p><p><a href="https://grandfallswindsor.com/first-habitat-for-humanity-homes-in-grand-falls-windsor-welcomed-with-key-presentation-ceremony/">Town announcement ↗</a> · <Link href="/bigger-picture/housing-proposals-to-homes">Why delivery matters ↗</Link></p></article>
        </div>
        <h3>Population estimates over time</h3>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",textAlign:"left",fontVariantNumeric:"tabular-nums"}}><caption style={{textAlign:"left",padding:"0 0 8px"}}>July 1 estimates for the town, 2021 boundaries</caption><thead><tr><th scope="col" style={{padding:"10px",borderBottom:"1px solid var(--line)"}}>Year</th><th scope="col" style={{padding:"10px",borderBottom:"1px solid var(--line)"}}>Residents</th></tr></thead><tbody>{[[2021,14287],[2022,14354],[2023,14447],[2024,14415],[2025,14510]].map(([year,population])=><tr key={year}><th scope="row" style={{padding:"10px",borderBottom:"1px solid var(--line)"}}>{year}</th><td style={{padding:"10px",borderBottom:"1px solid var(--line)"}}>{population.toLocaleString("en-CA")}</td></tr>)}</tbody></table>
        </div>
        <p>Source: <a href="https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710015501">Statistics Canada annual census subdivision estimates ↗</a>. Reviewed December 10, 2026.</p>
        <h3>What we still need to measure</h3>
        <p>Current rental availability and affordability, household income and employment, business activity, municipal finances and access to everyday services. We will add measures when a reliable municipal source and a clear definition are available; missing figures are not zero.</p>
        <p><Link href="/issues">Follow the decisions that may change these numbers ↗</Link></p>
      </section>
      <section><h2>Explore by topic</h2>
      <div className="movement-grid knowledge-grid">{topics.map(t=>{

        return <article key={t.slug}><p className="movement-kicker">{t.title}</p><h3><Link href={`/knowledge/${t.slug}`}>{t.question}</Link></h3><p>{t.intro}</p></article>;
      })}</div></section>
      <p><Link href="/bigger-picture">Read local essays ↗</Link> · <Link href="/issues">Follow local decisions ↗</Link></p>
    </div>
  </main></>;
}
