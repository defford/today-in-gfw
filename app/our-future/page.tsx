import type { Metadata } from "next";
import Link from "next/link";
import CommunityParticipation from "@/components/CommunityParticipation";
import { communityConfigured, submissionsOpen } from "@/lib/community-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Our Town, Our Future · Today in GFW", description: "A planned 90-day community discovery initiative for Grand Falls-Windsor." };

const phases = [
  { time: "Days 1–30", title: "Listen and discover", detail: "Gather residents’ experiences, strengths, aspirations and unmet needs. Seek perspectives across ages, neighbourhoods and circumstances." },
  { time: "Days 31–60", title: "Investigate and connect", detail: "Explore emerging themes alongside reliable evidence. Identify common ground, differences, unanswered questions and opportunities." },
  { time: "Days 61–90", title: "Reflect and prioritize", detail: "Share what we learned, explain the limitations, invite corrections and identify possible next steps together." }
];

export default function OurFuturePage() {
  const open = submissionsOpen();
  const configured = communityConfigured();
  return <main className="movement-page">
    <div className="wrap movement-nav"><Link href="/">← Today in GFW</Link><Link href="/charter">Founding charter ↗</Link></div>
    <section className="movement-banner"><div className="wrap">
      <p className="movement-kicker">OUR FIRST COMMUNITY INITIATIVE · {open ? "PARTICIPATION OPEN" : "IN DEVELOPMENT"}</p>
      <h1>Our town, <em>our future.</em></h1>
      <p>90 days of listening, learning and discovering what matters most to the people of Grand Falls-Windsor.</p>
      <p className="movement-status">{open ? "Share your perspective and help shape our community discovery." : "Participation has not opened yet. Initiative dates will be announced after the operational safeguards are ready."}</p>
    </div></section>
    <div className="wrap movement-content">
      <section><h2>What makes you proud to call Grand Falls-Windsor home?</h2><p>This will be our opening question. Together, we want to understand our strengths, what we value, what could improve and what we can contribute. No single person or organization speaks for the whole town.</p><p>Residents can contribute without joining a public debate or creating an account once participation opens.</p></section>
      <section id="contribute"><h2>Be part of the discovery</h2><CommunityParticipation open={open} configured={configured}/><p><Link href="/participation-privacy">Participation privacy notice</Link> · <Link href="/our-future/findings">What we are learning</Link></p></section>
      <section><h2>Three phases of discovery</h2><ol className="movement-phases">{phases.map(p => <li key={p.time}><small>{p.time}</small><h3>{p.title}</h3><p>{p.detail}</p></li>)}</ol></section>
      <section><h2>What we hope to discover</h2><div className="movement-grid"><article><h3>Our strengths</h3><p>Industries, talent, culture, relationships and resources that make our town distinctive.</p></article><article><h3>Our everyday needs</h3><p>Barriers and opportunities affecting households across generations.</p></article><article><h3>Our shared values</h3><p>Principles we can build upon, alongside differences that deserve continued discussion.</p></article><article><h3>Our potential</h3><p>Ideas and capabilities that could support economic, cultural and social prosperity.</p></article></div></section>
      <section><h2>What happens to what we learn?</h2><p>We plan to publish regular updates and a final synthesis, separating evidence from personal experiences and interpretations. Participation is voluntary; a self-selected response is not proof of community-wide agreement. We will report uncertainty, corrections, unresolved differences and practical next steps.</p><p>Explore the existing <Link href="/issues">civic tracker</Link>, <Link href="/#events">community calendar</Link> and <Link href="/bigger-picture">research journal</Link>.</p></section>
    </div>
  </main>;
}
