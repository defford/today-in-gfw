import type { Metadata } from "next";
import Link from "next/link";
import { ArticleArt } from "@/components/ArticleArt";
import JournalNav from "@/components/JournalNav";
import { articles, longDate } from "@/lib/perspectives";

export const metadata: Metadata = {
  title: "The Bigger Picture | Today in GFW",
  description: "An evolving civic journal examining the history, housing, economy, public realm and shared life of Grand Falls-Windsor.",
  alternates: {canonical:"/bigger-picture"}
};
export default function BiggerPicture(){
 const [featured,...others]=articles;
 return <><JournalNav/><main className="journal-home">
  <section className="journal-intro"><div className="wrap journal-intro-grid">
   <div>
    <h1>The bigger <em>picture.</em></h1>
    <p className="journal-lede">Explore the stories, ideas and choices shaping the future of Grand Falls-Windsor.</p>

   </div>

  </div></section>
  <section id="essays" className="journal-archive"><div className="wrap">
   <div className="journal-section-title"><h2>Local essays</h2></div>
   <div className="journal-feature-row"><Link href={`/bigger-picture/${featured.slug}`} className="journal-feature-card"><ArticleArt kind={featured.graphic} detail/><div className="journal-feature-copy"><span className="journal-pill">{featured.category}</span><h3>{featured.title}</h3><p>{featured.dek}</p><div className="journal-card-foot"><span>{longDate(featured.updated)} · {featured.readTime} MIN READ</span><b>Read the essay ↗</b></div></div></Link></div>
   <div className="journal-card-grid">{others.map(a=><Link href={`/bigger-picture/${a.slug}`} key={a.slug} className="journal-essay-card"><ArticleArt kind={a.graphic}/><div className="journal-essay-body"><span className="journal-card-index">{a.category}</span><h3>{a.title}</h3><p>{a.cardText}</p><div className="journal-card-foot"><span>UPDATED {longDate(a.updated)}</span><b>Read ↗</b></div></div></Link>)}</div>
  </div></section>

  <section className="journal-footer-note"><div className="wrap"><Link href="/knowledge">Explore by topic ↗</Link><Link href="/faq#events">About our research</Link></div></section>
 </main></>;
}
