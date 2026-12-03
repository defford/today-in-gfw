import type { Metadata } from "next";
import Link from "next/link";
import { topics, topicEvidence } from "@/lib/knowledge";

export const metadata: Metadata = {title:"Understand our town · Today in GFW",description:"A growing, source-linked record of what we know, what we are investigating and what remains unanswered in Grand Falls-Windsor.",alternates:{canonical:"/knowledge"}};

export default function KnowledgePage(){
  return <main className="movement-page">
    <div className="wrap movement-nav"><Link href="/">← Today in GFW</Link><Link href="/our-future">Our Town, Our Future ↗</Link></div>
    <section className="movement-banner"><div className="wrap">
      <p className="movement-kicker">A LIVING PICTURE OF GRAND FALLS-WINDSOR</p>
      <h1>Understand <em>our town.</em></h1>
      <p>Explore the questions shaping our shared future. Follow evidence, local decisions, research and community perspectives in one place.</p>
      <p className="movement-status">This is our developing understanding, not a declaration of what the town believes. Every topic remains open to correction and new evidence.</p>
    </div></section>
    <div className="wrap movement-content knowledge-content">
      <section><h2>What matters to everyday life?</h2><p>Choose a topic to find out what has been documented, how it could affect your household and what we still need to learn.</p>
      <div className="movement-grid knowledge-grid">{topics.map(t=>{
        const e=topicEvidence(t);
        return <article key={t.slug}><p className="movement-kicker">{t.title}</p><h3><Link href={`/knowledge/${t.slug}`}>{t.question}</Link></h3><p>{t.intro}</p><p className="knowledge-meta">{e.essays.length} research {e.essays.length===1?"essay":"essays"} · {e.issues.length} tracked {e.issues.length===1?"case":"cases"}</p><Link href={`/knowledge/${t.slug}`}>Explore topic ↗</Link></article>;
      })}</div></section>
      <section><h2>How our understanding grows</h2><div className="movement-grid"><article><h3>Document</h3><p>Find reliable public evidence and preserve its source and date.</p></article><article><h3>Interpret</h3><p>Examine household implications and competing explanations without confusing them with facts.</p></article><article><h3>Listen</h3><p>Consider reviewed, non-identifying resident perspectives when participation opens. Voluntary responses cannot establish town-wide consensus.</p></article><article><h3>Revise</h3><p>Record corrections, unresolved differences and what should be investigated next.</p></article></div>
      <p>Explore the <Link href="/issues">civic tracker</Link>, <Link href="/bigger-picture">research journal</Link> and <Link href="/our-future/findings">community findings</Link> for the underlying records.</p></section>
    </div>
  </main>;
}
