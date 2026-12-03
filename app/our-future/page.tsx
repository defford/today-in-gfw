import type { Metadata } from "next";
import Link from "next/link";
import CommunityParticipation from "@/components/CommunityParticipation";
import { communityConfigured, submissionsOpen } from "@/lib/community-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Our Town, Our Future · Today in GFW", description: "A planned 90-day community discovery initiative for Grand Falls-Windsor." };

export default function OurFuturePage() {
  const open = submissionsOpen();
  const configured = communityConfigured();
  return <main className="movement-page">
    <div className="wrap movement-nav"><Link href="/">← Today in GFW</Link><Link href="/faq#participation">FAQ</Link></div>
    <section className="movement-banner"><div className="wrap">
      <h1>Our town, <em>our future.</em></h1>
      <p>Help shape the future of Grand Falls-Windsor by sharing what you love, what could be better and what you hope to see.</p>
      <p className="movement-status">{open ? "Share your perspective below." : "Our first community conversation is coming soon."}</p>
    </div></section>
    <div className="wrap movement-content resident-content">
      <section id="contribute"><h2>What makes you proud to call Grand Falls-Windsor home?</h2><CommunityParticipation open={open} configured={configured}/></section>
      <section><h2>See what we learn together</h2><p>We'll share what residents tell us, what we agree on, where views differ and what we might do next.</p><Link className="btn btn-outline" href="/our-future/findings">Community findings ↗</Link></section>
      <p><Link href="/faq#participation">How participation works</Link> · <Link href="/participation-privacy">Privacy</Link> · <Link href="/knowledge">Explore our town</Link></p>
    </div>
  </main>;
}
