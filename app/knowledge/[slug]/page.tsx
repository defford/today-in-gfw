import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { topics, topicBySlug, topicEvidence, topicDate } from "@/lib/knowledge";
import { gfwLocalDate } from "@/lib/civic-issues";

type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return topics.map(t=>({slug:t.slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const t=topicBySlug((await params).slug);
 return t?{title:t.title+" · Today in GFW",description:t.intro,alternates:{canonical:`/knowledge/${t.slug}`}}:{title:"Topic not found"};
}
export const dynamic="force-dynamic";

export default async function TopicPage({params}:Props){
 const t=topicBySlug((await params).slug);if(!t)notFound();
 const {essays,issues,findings}=topicEvidence(t);
 const today=gfwLocalDate();
 return <main className="movement-page">
  <div className="wrap movement-nav"><Link href="/knowledge">← Understand our town</Link><Link href="/our-future">Our first initiative ↗</Link></div>
  <section className="movement-banner"><div className="wrap"><p className="movement-kicker">{t.title} · WORKING UNDERSTANDING</p><h1>{t.question}</h1><p>{t.intro}</p></div></section>
  <div className="wrap movement-content knowledge-content">
    <section><h2>Why it matters to your household</h2><p>{t.household}</p><p>These are areas of possible impact, not claims that a particular household has experienced them.</p></section>
    <section><h2>What has been documented</h2><p>The statements below come from our existing source-linked records. Dates refer to those records' last updates, not a fresh verification today. Follow the links for original evidence and context.</p>
      {essays.map(a=><article className="knowledge-record" key={a.slug}><p className="movement-kicker">RESEARCH RECORD · UPDATED {topicDate(a.updated)}</p><h3><Link href={`/bigger-picture/${a.slug}`}>{a.title}</Link></h3><ul>{a.known.map((k,i)=><li key={i}>{k}</li>)}</ul><Link href={`/bigger-picture/${a.slug}`}>Evidence and original sources ↗</Link></article>)}
      {issues.map(i=><article className="knowledge-record" key={i.slug}><p className="movement-kicker">CIVIC RECORD · CHECKED {topicDate(i.lastChecked)}</p><h3><Link href={`/issues/${i.slug}`}>{i.title}</Link></h3><p>{i.status} — {i.summary}</p>{i.nextCheck<=today&&<p className="knowledge-review-note">Further source review due (scheduled {topicDate(i.nextCheck)}). Do not assume this is the latest outcome.</p>}<ul>{i.known.map((k,n)=><li key={n}>{k}</li>)}</ul><Link href={`/issues/${i.slug}`}>Timeline and original sources ↗</Link></article>)}
    </section>
    <section><h2>How we interpret it</h2><p>These are working editorial interpretations, not established facts or statements of community consensus.</p>{essays.length===0&&<p>No research essay has been linked to this topic yet.</p>}
      {essays.map(a=><article className="knowledge-record" key={a.slug}><h3>{a.title}</h3><p>{a.thesis}</p><Link href={`/bigger-picture/${a.slug}`}>Read the argument and its limitations ↗</Link></article>)}
      {issues.map(i=><article className="knowledge-record" key={i.slug}><h3>{i.title}</h3><p>{i.whyItMatters}</p><Link href={`/issues/${i.slug}`}>Read the case ↗</Link></article>)}
    </section>
    <section><h2>What we still need to learn</h2><p>These questions guide further research and discovery. They do not imply that the town has agreed on any particular answer.</p><ul>{t.questions.map(q=><li key={q}>{q}</li>)}</ul>{issues.map(i=><article className="knowledge-record" key={i.slug}><h3>{i.title}</h3><ul>{i.openQuestions.map(q=><li key={q}>{q}</li>)}</ul><p>Next to watch: {i.nextToWatch}</p></article>)}{essays.map(a=><article className="knowledge-record" key={a.slug}><h3>{a.title}</h3><ul>{a.questions.map(q=><li key={q}>{q}</li>)}</ul></article>)}</section>
    <section><h2>What residents are telling us</h2>{findings.length===0?<p>No reviewed community findings have been published for this topic. We will distinguish resident experiences from verified evidence and will not infer consensus from voluntary responses.</p>:findings.map(f=><article className="knowledge-record" key={f.id}><p className="movement-kicker">REVIEWED COMMUNITY FINDING · {topicDate(f.updated)}</p><h3>{f.title}</h3><p>{f.summary}</p><p>{f.limitations}</p><Link href={`/our-future/findings#${f.id}`}>Methods, differences and next steps ↗</Link></article>)}<Link className="btn btn-outline" href="/our-future#contribute">Learn how to participate ↗</Link></section>
    <section><h2>Keep exploring</h2><div className="knowledge-related">{topics.filter(x=>x.slug!==t.slug).map(x=><Link key={x.slug} href={`/knowledge/${x.slug}`}>{x.title} ↗</Link>)}</div></section>
  </div>
 </main>;
}
