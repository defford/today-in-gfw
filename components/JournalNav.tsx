import Link from "next/link";
import MobileMenu from "@/components/MobileMenu";
export default function JournalNav({active = "journal"}: {active?: "journal" | "issues" | "none"}){
 return <><div className="journal-topline"><div className="wrap"><span>TODAY IN GFW</span><span>GRAND FALLS-WINDSOR · NEWFOUNDLAND & LABRADOR</span></div></div>
 <header className="journal-nav"><div className="wrap journal-nav-inside">
   <Link className="journal-logo" href="/"><img src="/assets/river-mark.svg" width="38" height="38" alt=""/><span>TODAY <em>IN</em> GFW<b>.</b></span></Link>
   <nav aria-label="Main navigation"><Link href="/#events">What's on</Link><Link href="/#stories">Local news</Link><Link href="/issues" aria-current={active === "issues" ? "page" : undefined}>Local decisions</Link><Link href="/our-future">Get involved</Link><Link href="/faq">FAQ</Link></nav>
   <MobileMenu />
 </div></header></>
}
