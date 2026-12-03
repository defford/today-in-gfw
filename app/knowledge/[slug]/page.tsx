import type { Metadata } from "next";
import Link from "next/link";
import JournalNav from "@/components/JournalNav";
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
 return <><JournalNav/><main className="movement-page">
  <div className="wrap movement-nav"><Link href="/knowledge">← Understand our town</Link></div>
  <section className="movement-banner"><div className="wrap"><p className="movement-kicker">{t.title}</p><h1>{t.question}</h1><p>{t.intro}</p></div></section>
  <div className="wrap movement-content knowledge-content resident-content">
    <section><h2>Why it matters to you</h2><p>{t.household}</p></section>
    {issues.length>0&&<section><h2>What's happening</h2>{issues.map(i=><article className="knowledge-record" key={i.slug}><h3><Link href={`/issues/${i.slug}`}>{i.title}</Link></h3><p>{i.status} — {i.summary}</p><small>Checked {topicDate(i.lastChecked)}{i.nextCheck<=today?" · May need updating":""}</small><p><Link href={`/issues/${i.slug}`}>Read the details ↗</Link></p></article>)}</section>}
    {essays.length>0&&<section><h2>Explore the bigger picture</h2>{essays.map(a=><article className="knowledge-record" key={a.slug}><h3><Link href={`/bigger-picture/${a.slug}`}>{a.title}</Link></h3><p>{a.thesis}</p><small>Analysis · Updated {topicDate(a.updated)}</small><p><Link href={`/bigger-picture/${a.slug}`}>Read the essay and sources ↗</Link></p></article>)}</section>}
    <section><h2>Questions worth exploring</h2><ul>{t.questions.map(q=><li key={q}>{q}</li>)}</ul></section>
    {findings.length>0&&<section><h2>What residents are telling us</h2>{findings.map(f=><article className="knowledge-record" key={f.id}><h3>{f.title}</h3><p>{f.summary}</p><Link href={`/our-future/findings#${f.id}`}>Read the findings ↗</Link></article>)}</section>}
    <section><h2>Other topics</h2><div className="knowledge-related">{topics.filter(x=>x.slug!==t.slug).map(x=><Link key={x.slug} href={`/knowledge/${x.slug}`}>{x.title} ↗</Link>)}</div></section>
  </div>
 </main></>;
}
