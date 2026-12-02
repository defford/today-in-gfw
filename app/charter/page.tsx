import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Founding charter · Today in GFW", description: "The proposed founding mission and commitments of Today in GFW." };

const principles = [
  ["Understanding before action", "We seek to understand our community through reliable evidence, historical context, lived experiences and diverse perspectives. Facts, interpretations and values are kept distinct."],
  ["Prosperity through participation", "Every resident can contribute knowledge, experiences or capabilities. Participation must be voluntary, accessible and meaningful across generations."],
  ["Practical value", "Our work should benefit residents in their everyday lives. Individual and collective prosperity should reinforce one another."],
  ["Independence", "We aspire to an institution that serves the community beyond its founder and independently of any political affiliation, business or institution. Today in GFW is not operated by the Town."],
  ["Constructive disagreement", "Unity does not require unanimity. We seek shared interests while preserving dissent, publishing inconvenient evidence and remaining open to correction."],
  ["Transparency and accountability", "We will consider contributions responsibly, share findings with appropriate privacy protections, and report successes, setbacks and limitations."],
  ["Earned credibility", "Credibility comes from accuracy, usefulness and openness to challenge, not claimed authority or assumed community consensus."],
  ["Responsible intelligence", "AI may organize and explain accumulated knowledge, but cannot decide community values or replace human judgment. Sources, uncertainty and corrections must remain visible."],
  ["Continuous evolution", "Our mission remains constant while our methods evolve with evidence, community participation and demonstrated needs."]
];

export default function CharterPage() {
  return <main className="movement-page">
    <div className="wrap movement-nav"><Link href="/">← Today in GFW</Link><Link href="/our-future">Our first initiative ↗</Link></div>
    <section className="movement-banner"><div className="wrap">
      <p className="movement-kicker">FOUNDING CHARTER · PROPOSED VERSION 0.1</p>
      <h1>What we <em>stand for.</em></h1>
      <p>To advance the collective prosperity of Grand Falls-Windsor by empowering residents to understand their community, discover its potential, participate in its development and witness its progress.</p>
    </div></section>
    <div className="wrap movement-content">
      <section><h2>Our vision</h2><p>A knowledgeable, connected and ambitious community pursuing economic prosperity, cultural enrichment and a richer quality of life across all generations.</p><p>This is a founding proposal, not a claim to represent the values of all residents. Our first discovery initiative will invite the community to help refine it.</p></section>
      <section><h2>Our principles</h2><div className="movement-grid">{principles.map(([title, detail]) => <article key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div></section>
      <section><h2>Our commitment</h2><p>We do not claim to have all the answers. By learning together, coordinating our capabilities and measuring our progress, we hope to discover better answers together. We cannot promise to resolve every issue or speak on behalf of the town.</p><p>Governance, funding and oversight arrangements will be developed transparently as the initiative evolves.</p><Link className="btn btn-outline" href="/our-future">Explore Our Town, Our Future ↗</Link></section>
    </div>
  </main>;
}
