import type { Metadata } from "next";
import Link from "next/link";
import { topics } from "@/lib/knowledge";

export const metadata: Metadata = {title:"Understand our town · Today in GFW",description:"A growing, source-linked record of what we know, what we are investigating and what remains unanswered in Grand Falls-Windsor.",alternates:{canonical:"/knowledge"}};

export default function KnowledgePage(){
  return <main className="movement-page">
    <div className="wrap movement-nav"><Link href="/">← Today in GFW</Link><Link href="/faq">FAQ</Link></div>
    <section className="movement-banner"><div className="wrap">
      
      <h1>Understand <em>our town.</em></h1>
      <p>Explore housing, jobs, culture and the other things that shape life in Grand Falls-Windsor.</p>

    </div></section>
    <div className="wrap movement-content knowledge-content">
      <section><h2>Explore by topic</h2>
      <div className="movement-grid knowledge-grid">{topics.map(t=>{

        return <article key={t.slug}><p className="movement-kicker">{t.title}</p><h3><Link href={`/knowledge/${t.slug}`}>{t.question}</Link></h3><p>{t.intro}</p></article>;
      })}</div></section>
      <p><Link href="/bigger-picture">Read local essays ↗</Link> · <Link href="/issues">Follow local decisions ↗</Link></p>
    </div>
  </main>;
}
