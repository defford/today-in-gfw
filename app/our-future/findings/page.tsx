import type { Metadata } from "next";
import Link from "next/link";
export const metadata:Metadata={title:"What we are learning · Today in GFW"};
export default function FindingsPage(){
 return <main className="movement-page"><div className="wrap movement-nav"><Link href="/our-future">← Our Town, Our Future</Link><Link href="/charter">Founding charter ↗</Link></div><section className="movement-banner"><div className="wrap"><p className="movement-kicker">COMMUNITY DISCOVERY · PUBLIC RECORD</p><h1>What we are <em>learning.</em></h1><p>Follow our shared understanding as it develops, including findings, unresolved questions and the limitations of our evidence.</p></div></section><div className="wrap movement-content"><section><h2>Preparing to listen</h2><p>No community findings have been published yet. We will publish reviewed, non-identifying summaries here when there is sufficient evidence, with dates, sources, participation limitations, disagreement and next steps. We will not publish raw submissions or invent progress figures.</p><Link className="btn btn-outline" href="/our-future#contribute">Explore the participation process ↗</Link></section></div></main>;
}
