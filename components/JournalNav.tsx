import Link from "next/link";
import MobileMenu from "@/components/MobileMenu";
export default function JournalNav({active="none"}:{active?:"journal"|"issues"|"none"}){
 return <header className="header resident-header"><div className="wrap nav">
   <Link className="brand" href="/" aria-label="Today in GFW home"><img className="brand-emblem" src="/assets/river-mark.svg" alt="" width="42" height="42"/><span className="brand-lockup"><span className="brand-word">TODAY <em>IN</em> GFW<span className="brand-period">.</span></span><span className="brand-subline">OUR TOWN · OUR FUTURE</span></span></Link>
   <nav className="nav-links" aria-label="Main navigation"><Link href="/#events">What's on</Link><Link href="/#stories">Local news</Link><Link href="/issues" aria-current={active==="issues"?"page":undefined}>Local decisions</Link><Link href="/our-future">Get involved</Link><Link href="/faq">FAQ</Link></nav><MobileMenu/>
 </div></header>;
}
